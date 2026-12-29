import { type Mat, Part, type V3, type Win } from '../../heroes/iconicKit';
import { frame, roofAt, segHead, smooth, spiral, strip } from '../../heroes/palaceKit';
import { boss, cartouche, festoon, leaf as spray, letter, scroll as curl, shell, type Strand } from '../../heroes/hofburgOrnament';
import type { Pt2 } from '../../../types';
import { carve } from './chisel';
import { CARVED, FOOT, GUTTER, hewn, IRON, LIME, pick, pierced, pipe, SASH, sash, SHADE, STONE, TILE, trim, WHITE } from './skin';
import { CONVENT } from './survey';

/**
 * Priory. Its front to the Postgasse from a photograph, the others from outline and heights alone: their windows are set in the same rhythm.
 * Drawn in map metres; fronts run left to right seen from outside.
 */

/** two storeys of windows of the front; the ground floor is lower towards the church */
const UP: Pt2 = [10.2, 12.0];
const MID: Pt2 = [6.95, 8.8];
const LOWER: Pt2 = [2.4, 4.25];

export function convent(p: Part) {
  west(p);
  frontGarden(p);
  bastion(p);
  courts(p);
  roofs(p);
}

/** moulded cornice under the eaves and the gutter on it, top at y */
function eaves(p: Part, pts: Pt2[], y: number, closed = false) {
  p.run(pts, [[0, y - 0.95], [0.05, y - 0.93], [0.05, y - 0.8], [0, y - 0.76], [0, y - 0.55], [0.08, y - 0.5], [0.12, y - 0.38], [0.26, y - 0.28], [0.3, y - 0.18], [0.3, y - 0.08], [0.36, y - 0.04]], WHITE, closed);
  p.run(pts, [[0.3, y - 0.06], [0.44, y - 0.04], [0.5, y + 0.04], [0.5, y + 0.1], [0.2, y + 0.14], [-0.2, y + 0.2]], GUTTER, closed);
}

/** plain window with its frame, one or two of them side by side */
function lights(q: Part, wins: Win[], z = 0, frameOf = true) {
  for (const o of wins) { sash(q, o, z - 0.2); if (frameOf) trim(q, LIME, o, z, 0.12, 0.022, null); }
}
const sill = (q: Part, a: number, b: number, y: number) => q.box(SHADE, a, b, y - 0.11, y, 0, 0.15);
const twin = (x: number, w: number, [lo, hi]: Pt2, gap = 0.26): Win[] => [-1, 1].map((s) => ({ x: x + (s * (w + gap)) / 2, w, lo, hi }));
const one = (x: number, w: number, [lo, hi]: Pt2): Win => ({ x, w, lo, hi });

function west(p: Part) {
  // wing beside the church: door on steps, windows in two storeys
  p.on([657.09, -299.07], [649.86, -286.59], (q, len) => {
    const door: Win = { x: 4.6, w: 1.2, lo: 1.3, hi: 3.75 };
    const top = [one(2.3, 1, UP), ...twin(7.0, 0.95, UP), one(11.9, 1, UP)];
    const mid = [one(2.3, 1, MID), ...twin(7.0, 0.95, MID), one(11.9, 1, MID)];
    const low = [one(2.0, 0.95, LOWER), one(8.0, 0.95, LOWER), one(11.9, 0.95, LOWER)];
    // panes of the ground floor sit in rows with the door
    q.wall(WHITE, 0, 6, 0.2, 5.2, [door, low[0]], 0, 0.3);
    q.wall(WHITE, 6, len, 0.2, 5.2, low.slice(1), 0, 0.3);
    pierced(q, WHITE, 0, len, 5.2, 13.7, [...top, ...mid], 0, 0.3);
    lights(q, [...top, ...mid, ...low]);
    for (const [a, b] of [[1.7, 2.9], [5.7, 8.3], [11.3, 12.5]]) for (const y of [UP[0], MID[0]]) sill(q, a, b, y);
    foot(q, 0, 3.6);
    foot(q, 5.6, len);
    // door with ears and a gable on brackets
    const z = 0;
    q.box(STONE, 3.75, 4.0, 0.2, 3.75, z, z + 0.12);
    q.box(STONE, 5.2, 5.45, 0.2, 3.75, z, z + 0.12);
    q.box(STONE, 3.65, 5.55, 3.75, 4.02, z, z + 0.14);
    for (const x of [3.85, 5.35]) q.box(CARVED, x - 0.1, x + 0.1, 3.95, 4.4, z, z + 0.24);
    q.hood(STONE, 4.6, 0.98, 4.38, z, 1, 0.42, 0.52);
    carve(q, CARVED, cartouche(4.6, 4.2, 0.12, 0.7, 0.3));
    q.box('#4b3a2e', 4.0, 5.2, 1.3, 3.75, -0.28, -0.24);
    for (const x of [4.3, 4.9]) for (const [a, b] of [[1.45, 2.25], [2.4, 3.6]]) frame(q, '#5b4738', x - 0.24, x + 0.24, a, b, -0.24, 0.05, 0.03);
    q.box('#35281f', 4.59, 4.61, 1.3, 3.75, -0.24, -0.225);
    q.ball('metal#9a8a5a', [4.72, 2.35, -0.2], 0.04, 6);
    // six steps running round three sides
    for (let i = 0; i < 6; i++) {
      const d = 0.95 + (5 - i) * 0.34;
      const [y0, y1] = [0.2 + (i * 1.1) / 6, 0.2 + ((i + 1) * 1.1) / 6];
      q.box(i % 2 ? '#c6bca8' : '#cbc2af', 4.6 - d - 0.35, 4.6 + d + 0.35, y0, y1, 0, d + 0.1);
      q.box('#b5ab97', 4.6 - d - 0.36, 4.6 + d + 0.36, y1 - 0.05, y1 - 0.035, 0, d + 0.115);
    }
  });
  p.on([649.86, -286.59], [657.04, -282.86], (q, len) => {
    const wins = [one(3.6, 1.05, UP), one(6.75, 1.0, UP), one(3.6, 1.05, MID), one(6.75, 1.0, MID)];
    pierced(q, WHITE, 0, len, 0.2, 13.7, wins, 0, 0.3);
    lights(q, wins);
    for (const o of wins) sill(q, o.x - 0.72, o.x + 0.72, o.lo);
    foot(q, 0, len);
    pipe(q, 2.1, 0.3, 13.6, 0);
  });
  // long wing
  p.on([657.04, -282.86], [646.65, -255.9], (q, len) => {
    const top = [one(2.45, 0.9, UP), ...twin(7.2, 0.95, UP), ...twin(11.8, 0.95, UP), one(15.5, 0.95, UP), ...twin(19.45, 1.0, UP), ...twin(24.6, 1.02, UP), one(27.7, 1.0, UP)];
    const n: Pt2 = [7.2, 8.7];
    const mid = [one(2.4, 0.85, n), one(7.2, 0.9, n), one(11.8, 0.9, n), one(15.5, 0.9, n), ...twin(19.5, 0.9, MID, 0.12), one(24.75, 1.0, MID), one(27.85, 1.05, MID)];
    const gate: Win = { x: 26.6, w: 1.7, lo: 1.5, hi: 4.55, arch: true };
    const bars: Win = { x: 19.2, w: 2.0, lo: 3.0, hi: 4.9 };
    const cellar = [one(4.8, 1, [2.6, 4.4]), one(9.4, 1, [2.6, 4.4]), one(14, 1, [2.6, 4.4])];
    pierced(q, WHITE, 0, 17, 0.2, 13.7, [...top.filter((o) => o.x < 17), ...mid.filter((o) => o.x < 17), ...cellar], 0, 0.3);
    pierced(q, WHITE, 17, len, 5.6, 13.7, [...top.filter((o) => o.x > 17), ...mid.filter((o) => o.x > 17)], 0, 0.3);
    q.wall(WHITE, 17, len, 0.2, 5.6, [bars, gate], 0, 0.35);
    lights(q, [...top, ...mid, ...cellar]);
    for (const o of top) q.box(LIME, o.x - o.w / 2 - 0.12, o.x + o.w / 2 + 0.12, o.lo - 0.1, o.lo, 0, 0.05);
    for (const o of mid) if (o.x < 19 || o.x > 20) sill(q, o.x - o.w / 2 - 0.2, o.x + o.w / 2 + 0.2, o.lo);
    sill(q, 18.3, 20.7, MID[0]);
    for (const o of cellar) grating(q, o, 0.06);
    // barred window with a basket grille
    q.pane(bars, -0.3, SASH, 2, 2, 0.08, '#3f494d');
    grating(q, bars, 0.1);
    foot(q, 0, 25.4);
    foot(q, 27.8, len);
    garden(q, gate);
    pipe(q, 1.15, 0.3, 13.6, 0);
    q.detail(0.04, () => { for (const [x, y] of [[13.2, 9.6], [22.3, 9.4], [21.0, 5.2]]) q.box('#8f8c84', x - 0.09, x + 0.09, y, y + 0.22, 0, 0.03); });
    // crack line where two houses of different age meet
    q.detail(0.02, () => q.box('#b9b5aa', 16.35, 16.37, 5, 13.2, 0, 0.012));
  });
  // corner piece with door no. 4
  p.on([646.65, -255.9], [644.02, -245.11], (q, len) => {
    const top = [...twin(3.9, 1.1, UP, 0.24), one(8.7, 1.15, UP)];
    const mid = [...twin(4.2, 1.15, MID, 0.14), one(9.0, 1.2, MID)];
    const low = twin(4.4, 1.05, [2.1, 4.25], 0.12);
    const slot: Win = { x: 7.0, w: 0.75, lo: 0.75, hi: 2.45 };
    const door: Win = { x: 9.45, w: 1.65, lo: 0.25, hi: 2.95 };
    pierced(q, WHITE, 0, len, 5.6, 13.7, [...top, ...mid], 0, 0.3);
    q.wall(WHITE, 0, 6.3, 0.2, 5.6, low, 0, 0.3);
    q.wall(WHITE, 6.3, 8.0, 0.2, 5.6, [slot], 0, 0.35);
    q.wall(WHITE, 8.0, len, 0.2, 5.6, [door], 0, 0.4);
    lights(q, [...top, ...mid, ...low]);
    for (const o of [top[2], mid[2]]) q.box('#a9a59b', o.x - 0.62, o.x + 0.62, o.hi + 0.28, o.hi + 0.42, 0, 0.09);
    sill(q, 2.55, 5.2, UP[0]);
    sill(q, 2.65, 5.75, MID[0]);
    sill(q, 3.05, 5.75, 2.1);
    sill(q, 8.05, 9.4, UP[0]);
    sill(q, 8.15, 9.85, MID[0]);
    q.flat('#2e2b28', 6.62, 7.38, 0.75, 2.45, -0.34);
    q.box('#d5d0c2', 6.8, 7.2, 0.85, 1.6, -0.34, -0.3);
    frame(q, SHADE, 6.58, 7.42, 0.7, 2.5, 0, 0.06, 0.05);
    foot(q, 0, 8.2);
    doorFour(q, door);
    pipe(q, len - 0.2, 0.3, 13.6, 0);
  });
  eaves(p, [[657.09, -299.07], [649.86, -286.59], [657.04, -282.86], [646.65, -255.9], [644.02, -245.11]], 14.25);
}

/** weathered plaster along the ground */
function foot(q: Part, a: number, b: number) {
  q.box('#cbc6b9', a, b, 0.2, 1.0, 0, 0.05);
  q.box('#c3beb0', a, b, 1.0, 1.04, 0, 0.045);
}

/** grille of round bars passing through each other */
function grating(q: Part, o: Win, z: number) {
  q.detail(0.05, () => {
    const [n, k] = [Math.round(o.w / 0.17), Math.round((o.hi - o.lo) / 0.19)];
    for (let i = 0; i <= n; i++) { const x = o.x - o.w / 2 + (o.w * i) / n; q.limb(IRON, [x, o.lo + 0.02, z], [x, o.hi - 0.02, z], 0.014, 0.014, 5); }
    for (let i = 0; i <= k; i++) { const y = o.lo + 0.03 + ((o.hi - o.lo - 0.06) * i) / k; q.limb(IRON, [o.x - o.w / 2, y, z + 0.012], [o.x + o.w / 2, y, z + 0.012], 0.014, 0.014, 5); }
    for (const x of [o.x - o.w / 2, o.x + o.w / 2]) for (const y of [o.lo + 0.1, o.hi - 0.1]) q.limb(IRON, [x, y, -0.1], [x, y, z], 0.014, 0.014, 4);
  });
}

/** arched gate from the front garden under the arms of the order */
function garden(q: Part, o: Win) {
  const { x } = o;
  const c = o.hi - o.w / 2;
  q.arc(STONE, x, c, o.w / 2, o.w / 2 + 0.24, 0, 0.1, 0, Math.PI, 16);
  for (const s of [-1, 1]) { q.box(STONE, x + s * (o.w / 2 + 0.12) - 0.12, x + s * (o.w / 2 + 0.12) + 0.12, o.lo, c, 0, 0.1); q.box(STONE, x + s * (o.w / 2 + 0.12) - 0.17, x + s * (o.w / 2 + 0.12) + 0.17, c - 0.12, c + 0.03, 0, 0.14); }
  q.flat('#1f2322', x - 0.85, x + 0.85, o.lo, c, -0.34);
  q.arc('#1f2322', x, c, 0, 0.85, -0.35, -0.34);
  q.detail(0.05, () => { for (let i = 0; i < 9; i++) { const u = -0.72 + i * 0.18; q.limb(IRON, [x + u, o.lo, -0.2], [x + u, c + Math.sqrt(0.7225 - u * u) - 0.03, -0.2], 0.014, 0.014, 5); } for (const y of [1.9, 2.8, 3.6]) q.box(IRON, x - 0.84, x + 0.84, y, y + 0.04, -0.22, -0.18); });
  q.box('#c1b7a4', x - 1.05, x + 1.05, 1.3, 1.5, -0.3, 0.42);
  const y = 5.55;
  const list: Strand[] = [boss([x, y, 0.02], 0.3, 0.42), ...shell(x, y + 0.36, 0.08, 0.2, 5)];
  for (const s of [-1, 1]) list.push(curl(x + s * 0.42, y + 0.24, 0.06, 0.15, s > 0 ? Math.PI : 0, -s * 1.3, 0.05), curl(x + s * 0.4, y - 0.26, 0.06, 0.13, s > 0 ? Math.PI : 0, s * 1.3, 0.045), spray([[x + s * 0.4, y + 0.02, 0.04], [x + s * 0.62, y - 0.02, 0.09], [x + s * 0.7, y - 0.28, 0.04]], 0.07));
  carve(q, CARVED, list);
  q.box(CARVED, x - 0.44, x + 0.44, y + 0.52, y + 0.6, 0, 0.2);
}

/** raised garden before the long wing: retaining wall with a coping, gravel path, lawn, bushes and the climbing roses of the gate */
function frontGarden(p: Part) {
  const top = 1.5;
  const wall: Pt2[] = [[649.72, -286.45], [646.5, -276.1], ...smooth([[644.1, -268.4], [643.15, -265], [642.75, -262.7], [642.75, -260.7], [643.2, -258.9], [644.05, -257.6], [645.1, -256.85], [646.3, -256.6]], 4)];
  const house: Pt2[] = [[647.1, -257.1], [657.0, -282.75]];
  const inner = (k: number): Pt2[] => wall.map(([x, z], i) => { const [a, b] = [wall[Math.max(0, i - 1)], wall[Math.min(wall.length - 1, i + 1)]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x - ((a[1] - b[1]) / l) * k, z - ((b[0] - a[0]) / l) * k]; });
  p.curve(() => { p.run(wall, [[0.05, 0.2], [0.05, 0.42], [0, 0.46], [0, top]], '#b9b09d');
  p.run(wall, [[0, top], [0.07, top + 0.01], [0.07, top + 0.11], [0.03, top + 0.14], [-0.33, top + 0.14], [-0.33, top - 0.2]], '#c2baa8'); });
  // sunk fields of the rendered wall and its joints
  p.detail(0.04, () => wall.slice(0, 3).forEach((a, i) => p.on(a, wall[i + 1], (q, len) => {
    const n = Math.max(1, Math.round(len / 2.4));
    for (let k = 0; k < n; k++) frame(q, '#a89f8b', (k * len) / n + 0.12, ((k + 1) * len) / n - 0.12, 0.62, top - 0.16, 0, 0.05, 0.02);
  })));
  p.volume([...inner(0.3), ...house], 0.2, top - 0.08, '#6f7d4c', null);
  // path
  const [a, b] = [inner(1.7), inner(3.1)];
  const way = [...a.slice(0, -9), ...b.slice(0, -15).reverse()];
  p.volume(way, 0.2, top - 0.05, '#a79f8f', null);
  const o = inner(0.75);
  for (let i = 0; i < 17; i++) {
    // even steps along the wall whatever the spacing of its points
    let d = ((i + 0.4 * pick(i, 3)) / 17) * o.slice(1).reduce((n, q, k) => n + Math.hypot(q[0] - o[k][0], q[1] - o[k][1]), 0);
    let k = 0;
    for (; k < o.length - 2; k++) { const l = Math.hypot(o[k + 1][0] - o[k][0], o[k + 1][1] - o[k][1]); if (d < l) break; d -= l; }
    const l = Math.hypot(o[k + 1][0] - o[k][0], o[k + 1][1] - o[k][1]);
    const f = Math.min(1, d / l);
    const h = 0.38 + 0.3 * pick(i, 8);
    bush(p, pick(i, 2) > 0.5 ? '#56693d' : '#64754a', [o[k][0] + (o[k + 1][0] - o[k][0]) * f, top + h * 0.75, o[k][1] + (o[k + 1][1] - o[k][1]) * f], [0.42 + 0.3 * pick(i, 5), h, 0.42 + 0.3 * pick(i, 6)], i);
  }
  // roses round the gate, heavier on the church side, and shrubs along the house
  p.on([657.04, -282.86], [646.65, -255.9], (q) => {
    const at: [number, number, number, number][] = [[25.0, 2.1, 0.6, 0.75], [24.6, 3.0, 0.62, 0.7], [25.15, 3.5, 0.5, 0.75], [24.95, 4.25, 0.62, 0.55], [25.7, 4.75, 0.55, 0.4], [26.6, 4.98, 0.6, 0.2], [27.5, 4.75, 0.42, 0.3], [27.95, 4.2, 0.36, 0.5]];
    at.forEach(([x, y, w, h], i) => bush(q, '#4f6439', [x, y, 0.26], [w, h, 0.27], 40 + i, '#a83240'));
    q.limb('#5b4a38', [24.9, 1.4, 0.12], [25.1, 4.2, 0.12], 0.035, 0.02, 5);
    [[2.2, 1.1], [6.1, 0.8], [10.6, 1.2], [15.8, 1.0], [21.9, 0.7]].forEach(([x, h], i) => bush(q, '#4a5f38', [x, top + h * 0.8, 0.95], [0.75, h, 0.6], 60 + i));
  });
}

/** shrub: a lumpy dark core inside a coat of single leaves, in flower if a colour is given */
export function bush(p: Part, m: Mat, c: V3, r: V3, seed: number, flower?: Mat) {
  const rnd = (i: number, k: number) => pick(seed * 7.3 + i, k + 31);
  p.curve(() => { for (let i = 0; i < 6; i++) p.ball('#35432a', [c[0] + (rnd(i, 1) - 0.5) * r[0] * 0.6, c[1] + (rnd(i, 2) - 0.5) * r[1] * 0.6, c[2] + (rnd(i, 3) - 0.5) * r[2] * 0.6], [r[0] * 0.5, r[1] * 0.5, r[2] * 0.5], 7); });
  p.detail(0.09, () => {
    const n = Math.round(520 * Math.min(1.5, Math.max(0.6, r[0] * r[1] * 3)));
    for (let i = 0; i < n; i++) {
      const [u, v] = [rnd(i, 4) * 2 * Math.PI, rnd(i, 5) * 2 - 1];
      const [s, k] = [Math.sqrt(1 - v * v), 0.66 + 0.38 * rnd(i, 6)];
      const e: V3 = [s * Math.cos(u), v, s * Math.sin(u)];
      const o: V3 = [c[0] + e[0] * r[0] * k, Math.max(c[1] - r[1] * 0.9, c[1] + e[1] * r[1] * k), c[2] + e[2] * r[2] * k];
      if (flower && i % 11 === 0 && k > 0.85) { p.ball(flower, o, 0.045, 5); continue; }
      // leaf lies roughly in the surface, tipped at random
      const t = rnd(i, 7) * 6.28;
      const a: V3 = [-e[2] * Math.cos(t) + (rnd(i, 8) - 0.5), Math.sin(t), e[0] * Math.cos(t) + (rnd(i, 9) - 0.5)];
      const b: V3 = [e[1] * a[2] - e[2] * a[1] + 0.001, e[2] * a[0] - e[0] * a[2], e[0] * a[1] - e[1] * a[0]];
      const g = 0.075 + 0.05 * rnd(i, 10);
      const at = (x: number, y: number): V3 => [o[0] + (a[0] * x + b[0] * y) * g, o[1] + (a[1] * x + b[1] * y) * g, o[2] + (a[2] * x + b[2] * y) * g];
      const q: [V3, V3, V3, V3] = [at(-1, 0), at(0, -0.5), at(1, 0), at(0, 0.5)];
      const l = 0.8 + 0.4 * rnd(i, 11);
      p.quad(m, ...q, l);
      p.quad(m, q[3], q[2], q[1], q[0], l);
    }
  });
}

/** baroque door: carved oak, over it an oval light between scrolls, garlands and a straight cornice */
function doorFour(q: Part, o: Win) {
  const { x } = o;
  for (const s of [-1, 1]) {
    q.box(STONE, x + s * 0.98 - 0.16, x + s * 0.98 + 0.16, 0.2, 3.1, 0, 0.13);
    q.box(STONE, x + s * 0.88 - 0.05, x + s * 0.88 + 0.05, 0.25, 3.0, 0, 0.18);
    q.box(FOOT, x + s * 0.98 - 0.2, x + s * 0.98 + 0.2, 0.2, 0.6, 0, 0.18);
    // scroll at the foot, its band rises in a hollow curve to a smaller one below the bracket
    q.arc(CARVED, x + s * 0.93, 3.46, 0, 0.17, 0, 0.1, 0, Math.PI * 2, 18);
    const foot = spiral(x + s * 0.93, 3.46, 0.15, 0.25, s * 1.8, 28);
    strip(q, CARVED, foot, foot.map((_, i) => 0.06 - i * 0.001), 0.1, 0.06);
    const band = smooth([[x + s * 1.09, 3.5], [x + s * 1.0, 3.72], [x + s * 0.84, 3.88], [x + s * 0.78, 4.12], [x + s * 0.84, 4.36], [x + s * 0.96, 4.44], [x + s * 1.0, 4.34], [x + s * 0.93, 4.29]], 6);
    strip(q, CARVED, band, band.map((_, i) => 0.13 - i * 0.0016), 0.02, 0.1);
    carve(q, CARVED, [0, 1, 2].map((i) => boss([x + s * (1.02 - i * 0.015), 4.18 - i * 0.1, 0.05], 0.05 - i * 0.008, 0.055)));
    q.box(CARVED, x + s * 0.88 - 0.1, x + s * 0.88 + 0.1, 4.55, 4.85, 0, 0.14);
    for (const y of [4.62, 4.72]) q.box(SHADE, x + s * 0.88 - 0.07, x + s * 0.88 + 0.07, y, y + 0.03, 0.14, 0.15);
  }
  q.box(STONE, x - 1.14, x + 1.14, 2.95, 3.1, 0, 0.18);
  q.run([[x - 1.12, 0], [x - 1.12, 0.1], [x + 1.12, 0.1], [x + 1.12, 0]], [[0, 3.08], [0.05, 3.1], [0.12, 3.16], [0.12, 3.24], [0, 3.27]], STONE);
  q.box(STONE, x - 0.85, x + 0.85, 3.26, 4.6, 0, 0.05);
  // oval light in a moulded ring
  const n = 26;
  const at = (i: number, k: number): Pt2 => { const a = (i / n) * 2 * Math.PI; return [x + Math.cos(a) * 0.5 * k, 3.88 + Math.sin(a) * 0.34 * k]; };
  for (let i = 0; i < n; i++) q.tri('glass#39434a', [x, 3.88, 0.055], [...at(i, 1), 0.055], [...at(i + 1, 1), 0.055]);
  q.curve(() => { for (let i = 0; i < n; i++) q.limb(CARVED, [...at(i, 1.12), 0.07], [...at(i + 1, 1.12), 0.07], 0.065, 0.065, 6); });
  q.detail(0.03, () => { for (const u of [-0.25, 0, 0.25]) { const h = 0.34 * Math.sqrt(1 - (u / 0.5) ** 2); q.limb(IRON, [x + u, 3.88 - h, 0.08], [x + u, 3.88 + h, 0.08], 0.012, 0.012, 4); } for (const v of [-0.12, 0.12]) { const w = 0.5 * Math.sqrt(1 - (v / 0.34) ** 2); q.limb(IRON, [x - w, 3.88 + v, 0.085], [x + w, 3.88 + v, 0.085], 0.012, 0.012, 4); } });
  q.prism('#bf9f8c', Array.from({ length: 28 }, (_, i): Pt2 => [x + Math.cos((i / 28) * 2 * Math.PI) * 0.27, 4.45 + Math.sin((i / 28) * 2 * Math.PI) * 0.11]), 0.05, 0.1);
  q.curve(() => { for (let i = 0; i < 28; i++) { const e = (k: number): V3 => [x + Math.cos((k / 28) * 2 * Math.PI) * 0.29, 4.45 + Math.sin((k / 28) * 2 * Math.PI) * 0.125, 0.09]; q.limb(CARVED, e(i), e(i + 1), 0.025, 0.025, 5); } });
  carve(q, CARVED, festoon(x - 0.78, x - 0.2, 4.6, 0.1, 0.14, 0.09, 0.35));
  carve(q, CARVED, festoon(x + 0.2, x + 0.78, 4.6, 0.1, 0.14, 0.09, 0.35));
  q.run([[x - 1.1, 0], [x - 1.1, 0.08], [x + 1.1, 0.08], [x + 1.1, 0]], [[0, 4.84], [0.05, 4.87], [0.08, 4.94], [0.24, 4.98], [0.24, 5.05], [0.3, 5.1], [0, 5.14]], STONE);
  // leaves
  const W: Mat = '#3f2f26';
  q.flat(W, x - 0.83, x + 0.83, o.lo, o.hi, -0.36);
  q.box('#4b392e', x - 0.83, x + 0.83, 2.3, 2.4, -0.36, -0.28);
  q.flat('glass#39434a', x - 0.74, x + 0.74, 2.42, 2.88, -0.345);
  for (const s of [-1, 1]) for (const [a, b] of [[0.4, 1.05], [1.2, 2.2]]) { frame(q, '#4b392e', x + s * 0.41 - 0.34, x + s * 0.41 + 0.34, a, b, -0.36, 0.06, 0.05); q.detail(0.06, () => q.prism('#46352b', [[x + s * 0.41 - 0.2, (a + b) / 2], [x + s * 0.41, a + 0.14], [x + s * 0.41 + 0.2, (a + b) / 2], [x + s * 0.41, b - 0.14]], -0.36, -0.33)); }
  q.box('#4b392e', x - 0.04, x + 0.04, o.lo, 2.3, -0.36, -0.29);
  q.ball('metal#a08a4c', [x + 0.12, 1.25, -0.28], 0.045, 8);
  letter(q, '#55504a', '4', x, 3.0, 0.1, 0.185);
  q.box('#b49b7c', 7.62, 8.12, 1.55, 1.85, 0, 0.02);
  q.detail(0.02, () => { for (let i = 0; i < 4; i++) q.flat('#6d5c46', 7.67, 8.07 - 0.06 * (i % 2), 1.6 + i * 0.055, 1.615 + i * 0.055, 0.022); });
}

// ------------------------------------------------------------ fronts without a photograph

/** rows of plain windows; `rows` are sill and top, `inset` the wall left at both ends */
function plain(q: Part, len: number, top: number, rows: Pt2[], pitch: number, o: { inset?: number; w?: number; low?: boolean } = {}) {
  const inset = o.inset ?? 0.9;
  const n = Math.max(1, Math.round((len - 2 * inset) / pitch));
  const wins = rows.flatMap((r) => Array.from({ length: n }, (_, i) => one(inset + ((i + 0.5) * (len - 2 * inset)) / n, o.w ?? 1.05, r)));
  pierced(q, WHITE, 0, len, 0.2, top, wins, 0, 0.28);
  lights(q, wins);
  for (const w of wins) sill(q, w.x - w.w / 2 - 0.18, w.x + w.w / 2 + 0.18, w.lo);
  foot(q, 0, len);
}

function bastion(p: Part) {
  // east wing over the Dominikanerbastei
  const E: Pt2[] = [[683.61, -229.59], [688.18, -237.34], [704.94, -258.63]];
  E.slice(0, -1).forEach((a, i) => p.on(a, E[i + 1], (q, len) => {
    plain(q, len, 15.8, [[3.2, 5.0], [6.9, 8.75], [10.2, 12.0], [13.1, 14.5]], 3.05);
    if (i) for (const x of [0.3, len - 0.3]) pipe(q, x, 0.3, 15.7, 0);
  }));
  eaves(p, E, 16.3);
  // south end towards the yard of the neighbour, short piece in the corner
  p.on([663.89, -227.86], [674.77, -222.58], (q, len) => { plain(q, len, 15.8, [[3.3, 5.1], [6.9, 8.75], [10.2, 12.0], [13.1, 14.5]], 2.95); pipe(q, 0.4, 0.3, 15.7, 0); });
  p.on([676.26, -224.92], [679.45, -222.88], (q, len) => plain(q, len, 15.8, [[6.9, 8.75], [10.2, 12.0]], 3));
  p.on([679.45, -222.88], [683.61, -229.59], (q, len) => plain(q, len, 15.8, [[3.2, 5.0], [6.9, 8.75], [10.2, 12.0]], 3));
  eaves(p, [[671.23, -238.38], [663.89, -227.86], [674.77, -222.58]], 16.3);
  eaves(p, [[676.26, -224.92], [679.45, -222.88], [683.61, -229.59]], 16.3);
  // north-east end beside the sacristy: the wing itself, a lower strip before it, and the porch before that
  p.on([704.94, -258.63], [693.89, -267.96], (q, len) => plain(q, len, 15.8, [[13.1, 14.5]], 3, { inset: 1.6 }));
  eaves(p, [[704.94, -258.63], [697.4, -264.99]], 16.3);
  const N: Pt2[] = [[703.63, -256.97], [704.47, -256.31], [706.59, -258.84], [694.65, -268.91], [693.85, -267.99]];
  N.slice(0, -1).forEach((a, i) => p.on(a, N[i + 1], (q, len) => plain(q, len, 10.75, i === 2 ? [[7.2, 9.0]] : [], 3)));
  p.run(N, [[0, 10.6], [0.05, 10.64], [0.08, 10.78], [0.2, 10.86], [0.24, 10.98]], WHITE);
  p.run(N, [[0.24, 10.96], [0.3, 11], [0.3, 11.08], [-0.2, 11.16]], 'metal#86a698');
  p.volume([...N, [704.94, -258.63]], 10, 11.14, 'seam#8b9a92', null);
  const L: Pt2[] = [[706.59, -258.84], [708.06, -260.59], [708.14, -261.61], [701.58, -267.14], [700.62, -267.08], [699.05, -265.19]];
  L.slice(0, -1).forEach((a, i) => p.on(a, L[i + 1], (q, len) => {
    const o: Win[] = len > 5 ? [1.4, 4.3, 7.2].map((x) => ({ x, w: 1.3, lo: 3.65, hi: 5.0 })) : len > 2.2 ? [{ x: len / 2, w: 1.0, lo: 3.65, hi: 5.0 }] : [];
    q.wall(WHITE, 0, len, 0.2, 5.5, o, 0, 0.25);
    lights(q, o);
    foot(q, 0, len);
  }));
  p.run(L, [[0, 5.45], [0.12, 5.55], [0.2, 5.7], [0.3, 5.74], [0.32, 5.9], [-0.4, 6.05]], 'metal#86a698');
  p.volume(L, 5, 6.02, 'seam#7fa593', null);
  // wall towards the sacristy and the gap beside the choir
  p.on([693.85, -267.99], [690.49, -271.78], (q, len) => { q.flat(WHITE, 0, len, 0.2, 17.6, 0); });
  // south side towards the low yard
  const Y: Pt2[] = [[655.03, -241.27], [656.39, -246.41], [671.23, -238.38], [663.89, -227.86]];
  Y.slice(0, -1).forEach((a, i) => p.on(a, Y[i + 1], (q, len) => plain(q, len, i === 2 ? 15.8 : 12.75, [[3.4, 5.2], [6.9, 8.75], [10.2, 11.9], ...(i === 2 ? [[13.1, 14.5] as Pt2] : [])], 3.1)));
  eaves(p, Y.slice(0, 3), 13.3);
}

/** cloister court, light well, and the narrow yard along the choir */
function courts(p: Part) {
  // seen from inside: walk so that the court lies to the left on the map
  const C: [Pt2, Pt2, number, number][] = [
    [[673.5, -278.28], [664.77, -261.12], 16.4, 3.05],
    [[664.77, -261.12], [681.11, -252.03], 12.7, 3.1],
    [[681.11, -252.03], [690.83, -263.66], 14.7, 3.0],
    [[690.83, -263.66], [673.5, -278.28], 14.7, 3.05],
  ];
  for (const [a, b, top, pitch] of C) p.on(b, a, (q, len) => {
    const upper: Pt2[] = top > 16 ? [[6.0, 7.8], [9.5, 11.3], [13, 14.6]] : top > 14 ? [[6.0, 7.8], [9.9, 11.7]] : [[5.9, 7.6], [9.3, 11.0]];
    const n = Math.round((len - 1) / pitch);
    const step = (len - 1) / n;
    const wins = upper.flatMap((r) => Array.from({ length: n }, (_, i) => one(0.5 + (i + 0.5) * step, 1.05, r)));
    pierced(q, WHITE, 0, len, 4.9, top, wins, 0, 0.28);
    lights(q, wins);
    for (const w of wins) sill(q, w.x - 0.7, w.x + 0.7, w.lo);
    // glazed arches of the cloister walk
    const arch = Array.from({ length: n }, (_, i): Win => ({ x: 0.5 + (i + 0.5) * step, w: 1.8, lo: 1.1, hi: 3.95, arch: true }));
    q.wall(WHITE, 0, len, 0.2, 4.9, arch, 0, 0.45);
    for (const o of arch) {
      q.pane(o, -0.4, SASH, 2, 3, 0.07, '#434f55');
      const c = o.hi - o.w / 2;
      q.arc(LIME, o.x, c, 0.91, 1.07, 0, 0.04, 0, Math.PI, 14);
      q.box(SHADE, o.x - 1.05, o.x + 1.05, 0.98, 1.1, 0, 0.12);
    }
    for (let i = 0; i <= n; i++) { const x = Math.min(len - 0.3, Math.max(0.3, 0.5 + i * step)); q.box(LIME, x - 0.25, x + 0.25, 0.2, 4.6, 0, 0.1); q.box(LIME, x - 0.31, x + 0.31, 4.4, 4.62, 0, 0.16); }
    q.run([[0, 0], [len, 0]], [[0, 4.72], [0.08, 4.75], [0.14, 4.86], [0.14, 4.94], [0, 4.98]], LIME);
    eaves(q, [[0, 0], [len, 0]], top + 0.55);
    pipe(q, 0.35, 0.3, top + 0.3, 0.02);
  });
  // well between the two western wings
  const W: Pt2[] = [[658.43, -285.31], [661.24, -290.17], [664.27, -287.71], [662.72, -285.01], [662.87, -284.92], [661.92, -283.28]];
  W.forEach((a, i) => { const b = W[(i + 1) % W.length]; p.on(a, b, (q, len) => (len > 2.5 ? plain(q, len, 14.4, [[6.9, 8.6], [10.2, 11.9]], 2.6, { w: 0.9, inset: 0.4 }) : q.flat(WHITE, 0, len, 0.2, 14.4, 0))); });
  // rear wall towards the church where it shows above the aisle, wall of the wing between church and east wing
  p.on([672.15, -288.26], [660.89, -297.07], (q, len) => q.flat(WHITE, 0, len, 12, 19.4, 0));
  p.on([683.64, -277.33], [671.42, -287.27], (q, len) => q.flat(WHITE, 0, len, 12, 18.8, 0));
}

// ------------------------------------------------------------ roofs

const FACES = CONVENT;

function roofs(p: Part) {
  // slight slopes: copper over the cloister walk, brown sheet elsewhere
  const skin = (f: V3[], slope: number): Mat => (f.every((v) => v[2] < 18.5) && slope < 0.5 ? (f[0][0] > 680 ? 'seam#7fa593' : 'seam#8d6a5a') : TILE);
  // walls under the steps between roofs begin above the top windows, but deeper round the light well
  const deep = (f: V3[]) => f.some(([x, z]) => x < 676 && z < -276) && !f.some(([x, z]) => x > 671 && z > -279);
  p.faces(FACES.filter(deep), skin, 13.05, WHITE);
  p.faces(FACES.filter((f) => !deep(f)), skin, 15.05, WHITE);
  for (const [a, b] of [[[678.84, -248.88], [681.11, -252.03]], [[659.41, -257.37], [664.77, -261.12]]] as [Pt2, Pt2][]) for (const [c, d] of [[a, b], [b, a]]) p.on(c, d, (q, len) => q.flat(WHITE, 0, len, 12.8, 15.1, 0));
  // ridge tiles
  const seen = new Set<string>();
  for (const f of FACES) f.forEach((a, i) => {
    const b = f[(i + 1) % f.length];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.5 || Math.max(a[2], b[2]) < 17.6) return;
    const k = [a, b].map((v) => `${Math.round(v[0])},${Math.round(v[1])}`).sort().join();
    if (seen.has(k)) p.limb('tile#8a5747', [a[0], a[2] + 0.02, a[1]], [b[0], b[2] + 0.02, b[1]], 0.11, 0.11, 6);
    seen.add(k);
  });
  dormer(p);
  // chimneys: x, z, width along the ridge, depth, top; positions and heights from the laser scan
  const W: Pt2 = [-0.36, 0.933];
  const X: Pt2 = [-0.854, 0.52];
  const E: Pt2 = [-0.6, -0.8];
  const list: [number, number, number, number, number, Pt2][] = [
    [648.6, -254.5, 1.5, 0.75, 21.9, W], [652.9, -260.1, 1.0, 0.7, 22.7, W], [657.1, -267, 1.1, 0.6, 21.5, W], [658.8, -263.2, 1.3, 0.65, 22.1, W], [660.2, -266.4, 1.1, 0.6, 21.8, W], [662.3, -269.6, 1.5, 0.65, 22.1, W],
    [658.8, -270.4, 1.0, 0.6, 22.1, W], [660.5, -273.2, 0.9, 0.55, 21.6, W], [662.5, -277.2, 0.9, 0.55, 21.7, W], [671.7, -287.5, 1.5, 0.8, 25.3, X], [661.4, -291, 1.4, 0.7, 21.4, W], [663.6, -293.7, 1.4, 0.7, 22.7, X], [668.6, -293.6, 1.2, 0.7, 22.7, X],
    [658.6, -284.6, 1.1, 0.7, 20.7, W], [657.9, -248.9, 1.4, 0.65, 22.3, X], [664.1, -249.2, 1.1, 0.6, 22.8, X], [666.8, -252.5, 1.0, 0.6, 22.6, X], [670.8, -250.8, 1.5, 0.65, 23.8, X], [677, -247.1, 1.2, 0.6, 23.8, X], [674.8, -242.7, 1.3, 0.65, 23.4, X], [669.6, -245.9, 1.1, 0.6, 23.1, X],
    [694.6, -255.3, 1.2, 0.65, 24.5, E], [689.2, -247.4, 1.7, 0.65, 24.5, E], [684.6, -241.2, 1.2, 0.65, 24.5, E], [679.9, -235, 1.4, 0.65, 24.6, E], [677.2, -231.3, 1.3, 0.65, 24.8, E], [699.4, -261.7, 1.0, 0.6, 20.9, E], [671.6, -229.2, 4.4, 0.6, 24.4, X],
  ];
  for (const c of list) chimney(p, ...c);
  hooks(p);
}

function chimney(p: Part, x: number, z: number, w: number, d: number, top: number, [u, v]: Pt2) {
  const y = roofAt(FACES, x, z);
  if (y < 0) return;
  p.on([x - (u * w) / 2, z - (v * w) / 2], [x + (u * w) / 2, z + (v * w) / 2], (q) => {
    q.box('#dcd8cc', 0, w, Math.min(y, top) - 1.6, top - 0.1, -d / 2, d / 2, true);
    q.box('#c9c4b6', -0.05, w + 0.05, top - 0.42, top - 0.3, -d / 2 - 0.05, d / 2 + 0.05, true);
    q.box('#a9a59a', -0.08, w + 0.08, top - 0.1, top, -d / 2 - 0.08, d / 2 + 0.08, true);
    // lead round the foot
    q.box('metal#6c7371', -0.04, w + 0.04, y - 1.2, y + 0.14, -d / 2 - 0.04, d / 2 + 0.04, true);
    const n = Math.max(1, Math.round(w / 0.5));
    for (let i = 0; i < n; i++) q.lathe('#7a4d3d', [[0.12, top], [0.1, top + 0.32], [0.13, top + 0.36], [0.08, top + 0.37], [0.08, top + 0.2], [0, top + 0.2]], ((i + 0.5) * w) / n, 0, 8);
  });
}

/** dormer on the eaves of the long wing with a pointed gable and wooden shutters */
function dormer(p: Part) {
  const a: Pt2 = [657.04, -282.86];
  const b: Pt2 = [646.65, -255.9];
  p.on(a, b, (q) => {
    const [x, h, y0, y1] = [17.1, 1.55, 14.1, 16.35];
    const o: Win = { x, w: 1.75, lo: 14.1, hi: 16.2 };
    q.wall(WHITE, x - h, x + h, y0, y1, [o], 0.02, 0.2);
    segHead(q, WHITE, o, 0.3, 0.02);
    q.flat('#3a2b22', x - 0.88, x + 0.88, 14.1, 16.2, -0.17);
    for (const s of [-1, 1]) {
      q.box('#4a3428', x + s * 0.44 - 0.42, x + s * 0.44 + 0.42, 14.12, 16.1, -0.17, -0.12);
      q.detail(0.05, () => { for (let i = 0; i < 17; i++) q.quad('#5d4334', [x + s * 0.44 - 0.35, 14.22 + i * 0.11, -0.08], [x + s * 0.44 + 0.35, 14.22 + i * 0.11, -0.08], [x + s * 0.44 + 0.35, 14.3 + i * 0.11, -0.12], [x + s * 0.44 - 0.35, 14.3 + i * 0.11, -0.12]); });
      // cheek running back into the roof
      const [e, w] = [x + s * h, 4.6];
      if (s > 0) q.quad(WHITE, [e, y0, 0.02], [e, y0, -w], [e, y1, -w], [e, y1, 0.02], 0.94); else q.quad(WHITE, [e, y0, -w], [e, y0, 0.02], [e, y1, 0.02], [e, y1, -w], 0.94);
      const f = x + s * (h + 0.25);
      const r = 18.15;
      const c: V3[] = [[f, y1 - 0.12, 0.25], [x, r, 0.25], [x, r, -5.2], [f, y1 - 0.12, -5.2]];
      if (s > 0) q.quad(TILE, c[0], c[3], c[2], c[1]); else q.quad(TILE, c[0], c[1], c[2], c[3]);
      q.prism(WHITE, s > 0 ? [[f, y1 - 0.2], [f, y1 - 0.08], [x, r + 0.04], [x, r - 0.12]] : [[f, y1 - 0.08], [f, y1 - 0.2], [x, r - 0.12], [x, r + 0.04]], 0, 0.26);
    }
    q.prism(WHITE, [[x - h, y1], [x + h, y1], [x, 18.05]], -0.2, 0.02);
    q.box(LIME, x - h - 0.12, x + h + 0.12, y1 - 0.12, y1 + 0.02, 0, 0.16);
    q.box(SHADE, x - 1.1, x + 1.1, 13.96, 14.1, -0.1, 0.16);
    q.limb('tile#8a5747', [x, 18.17, 0.3], [x, 18.17, -4.6], 0.09, 0.09, 6);
  });
}

/** snow hooks above the eaves and small iron roof lights */
function hooks(p: Part) {
  const lines: [Pt2, Pt2][] = [[[657.04, -282.86], [646.65, -255.9]], [[646.65, -255.9], [644.02, -245.11]], [[657.09, -299.07], [649.86, -286.59]], [[649.86, -286.59], [657.04, -282.86]], [[688.18, -237.34], [704.94, -258.63]]];
  lines.forEach(([a, b], k) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n: Pt2 = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
    const at = (s: number, d: number): Pt2 => [a[0] + ((b[0] - a[0]) * s) / len - n[0] * d, a[1] + ((b[1] - a[1]) * s) / len - n[1] * d];
    p.detail(0.06, () => {
      for (const d of [1.0, 1.7]) {
        let old: V3 | undefined;
        for (let s = d + 0.4; s < len - d; s += 1.1) {
          const [x, z] = at(s, d);
          const y = roofAt(FACES, x, z);
          if (y < 0 || (!k && Math.abs(s - 17.1) < 2)) { old = undefined; continue; }
          const c: V3 = [x, y + 0.24, z];
          p.limb(GUTTER, [x, y, z], c, 0.016, 0.016, 4);
          if (old && Math.abs(old[1] - c[1]) < 0.35) p.limb(GUTTER, old, c, 0.02, 0.02, 4);
          old = c;
        }
      }
    });
    for (let s = 3.4 + pick(k, 1); s < len - 2.5; s += 6.3) {
      if (!k && Math.abs(s - 17.1) < 2.4) continue;
      const [x, z] = at(s, 3.1);
      light(p, x, z, n);
    }
  });
}

function light(p: Part, x: number, z: number, n: Pt2) {
  const e = 0.35;
  const [y, a, b] = [roofAt(FACES, x, z), roofAt(FACES, x + n[0] * e, z + n[1] * e), roofAt(FACES, x - n[0] * e, z - n[1] * e)];
  if (y < 0 || a < 0 || b < 0) return;
  const u: Pt2 = [n[1], -n[0]];
  // r along the eaves, t down the slope
  const at = (r: number, t: number, h: number): V3 => [x - u[0] * r + n[0] * t * e, y + h + (a - b) * 0.5 * t, z - u[1] * r + n[1] * t * e];
  const c: Pt2[] = [[-0.33, 1], [0.33, 1], [0.33, -1], [-0.33, -1]];
  c.forEach(([r, t], i) => { const [s, v] = c[(i + 1) % 4]; p.quad('metal#777f7d', at(r, t, -0.1), at(s, v, -0.1), at(s, v, 0.12), at(r, t, 0.12)); });
  p.quad('metal#8c9492', at(-0.33, 1, 0.12), at(0.33, 1, 0.12), at(0.33, -1, 0.12), at(-0.33, -1, 0.12));
  p.quad('sky#8fa3aa', at(-0.26, 0.8, 0.13), at(0.26, 0.8, 0.13), at(0.26, -0.8, 0.13), at(-0.26, -0.8, 0.13));
}
