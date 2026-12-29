import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { ALU, FIRST, FLOOR, GRANITE, JOINT, rnd, shops, STEEL, twin, WHITE } from './tower';

/**
 * Wings on the Schottenring, on the quay and in the lane behind, the taller cross wing and the glass-roofed court. Fronts after Commons
 * "Wien 01 Ringturm 2014 a" and "2018 b"; street level after street photographs (Panoramax). Roofs from the city's roof model and orthophoto.
 */

const EDGE = 25.75;
const EAVE = 28.45;
const STONE = '#c6c4bc';
const RENDER = '#cfcdc6';
const RED = '#c8372f';
const FLOORS = 6;
/** the storeys above project over street level */
const UNDER = 4.7;

/** slabs of stone with paired windows; n bays between the plain ends */
function cladding(q: Part, l: number, n: number, m: Mat = STONE, y0 = UNDER, y1 = EDGE, seams = true) {
  const pitch = Math.min(2.78, (l - 0.5) / n);
  const edge = (l - n * pitch) / 2;
  const at = (i: number) => edge + (i + 0.5) * pitch;
  let from = y0;
  for (let k = 0; k < FLOORS; k++) {
    const y = FIRST + k * FLOOR;
    if (y - 1 < y0 || y + 0.9 > y1) continue;
    const to = k === FLOORS - 1 ? y1 : y + FLOOR / 2;
    const wins = Array.from({ length: n }, (_, i): Win => ({ x: at(i), w: 1.72, lo: y - 0.83, hi: y + 0.83 }));
    q.wall(m, 0, l, from, to, wins, 0, 0.2);
    for (const o of wins) { twin(q, o.x, o.w, o.lo, o.hi, -0.17); q.box(ALU, o.x - 0.9, o.x + 0.9, o.lo - 0.05, o.lo, -0.15, 0.06); }
    from = to;
    if (!seams) continue;
    // joints of the slabs: at every floor and beside every window
    q.detail(0.03, () => {
      for (const h of [-0.83, 0.83]) q.flat(JOINT, 0, l, y + h * 1.12 - 0.008, y + h * 1.12 + 0.008, 0.004);
      for (let i = 0; i < n; i++) for (const t of [-0.45, 0.45]) q.flat(JOINT, at(i) + t - 0.007, at(i) + t + 0.007, y + 0.93, y + FLOOR - 0.93, 0.004);
    });
  }
  if (from < y1) q.flat(m, 0, l, from, y1, 0);
  if (seams) q.detail(0.03, () => { for (let i = 0; i <= n; i++) for (const t of [-0.27, 0.27]) { const x = edge + i * pitch + t; if (x > 0.05 && x < l - 0.05) q.flat(JOINT, x - 0.007, x + 0.007, y0, y1, 0.004); } });
  q.box(STEEL, 0, l, y1, y1 + 0.06, -0.3, 0.05);
}

/** set-back storey of glass behind a railing, leaning in a little */
function glazed(p: Part, path: Pt2[], from: number, to: number) {
  for (let i = 0; i + 1 < path.length; i++) p.on(path[i], path[i + 1], (q, l) => {
    const n = Math.max(1, Math.round(l / 1.36));
    const [z0, z1] = [-0.75, -1.05];
    for (let k = 0; k < n; k++) {
      const [a, b] = [(k * l) / n, ((k + 1) * l) / n];
      const m: Mat = rnd(k, l) < 0.6 ? 'sky#7d99a2' : 'glass#41515c';
      q.quad(m, [a, from + 0.35, z0], [b, from + 0.35, z0], [b, to, z1], [a, to, z1], 0.92 + 0.14 * rnd(k, 2));
      q.quad(ALU, [a - 0.04, from, z0 + 0.05], [a + 0.04, from, z0 + 0.05], [a + 0.04, to, z1 + 0.05], [a - 0.04, to, z1 + 0.05]);
      if (k % 2) { q.quad(ALU, [a - 0.02, from + 0.05, z0 + 0.05], [a - 0.02, from + 0.05, z0 + 0.42], [a - 0.02, to, z1 + 0.05], [a - 0.02, to, z1 + 0.04], 0.9); q.quad(ALU, [a + 0.02, from + 0.05, z0 + 0.42], [a + 0.02, from + 0.05, z0 + 0.05], [a + 0.02, to, z1 + 0.04], [a + 0.02, to, z1 + 0.05], 0.9); }
    }
    q.box('#8d9392', 0, l, from, from + 0.35, z0 - 0.1, z0 + 0.04);
    // railing
    q.detail(0.05, () => {
      for (const y of [0.35, 0.65, 0.95]) q.box(STEEL, 0, l, from + y - 0.018, from + y + 0.018, -0.2, -0.165, true);
      for (let k = 0; k <= n; k += 1) q.box(STEEL, (k * l) / n - 0.018, (k * l) / n + 0.018, from + 0.05, from + 0.95, -0.2, -0.165, true);
    });
  });
}

/** solar panels in rows on a roof */
function solar(p: Part, x0: number, x1: number, z0: number, z1: number, y: number, along: 'x' | 'z') {
  const [a, b] = along === 'x' ? [x1 - x0, z1 - z0] : [z1 - z0, x1 - x0];
  const [n, m] = [Math.max(1, Math.round(a / 1.05)), Math.max(1, Math.round(b / 1.7))];
  p.box('#7e8483', x0, x1, y, y + 0.1, z0, z1, true);
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const [u0, u1, v0, v1] = [i / n, (i + 1) / n, j / m, (j + 1) / m];
    const [X0, X1, Z0, Z1] = along === 'x' ? [x0 + u0 * a, x0 + u1 * a, z0 + v0 * b, z0 + v1 * b] : [x0 + v0 * b, x0 + v1 * b, z0 + u0 * a, z0 + u1 * a];
    p.quad('sky#2f3d50', [X0 + 0.03, y + 0.13, Z1 - 0.03], [X1 - 0.03, y + 0.13, Z1 - 0.03], [X1 - 0.03, y + 0.13, Z0 + 0.03], [X0 + 0.03, y + 0.13, Z0 + 0.03], 0.88 + 0.2 * rnd(i + j * 31, x0));
  }
}

/** company's sign: letters on a red line, a shield with a tulip at the right end; drawn from its left lower corner */
function sign(q: Part, text: string, w: number, h: number, y: number, second?: string) {
  const s = h * 1.55;
  const c = (w - s - 0.3) / 2;
  q.text(WHITE, text, c, y, h, 0, 0.14, 6.6);
  q.box(RED, 0, w, y - 0.24, y - 0.13, 0, 0.1, true);
  // shield
  const x = w - s;
  q.box(RED, x, w, y - 0.1, y + s - 0.1, 0, 0.2, true);
  for (const [a, b, d, e] of [[0.3, 0.46, 0.55, 0.72], [0.54, 0.7, 0.55, 0.72], [0.3, 0.46, 0.76, 0.93], [0.54, 0.7, 0.76, 0.93]]) q.flat(WHITE, x + a * s, x + b * s, y - 0.1 + d * s, y - 0.1 + e * s, 0.21);
  for (const e of [-1, 1]) q.quad(WHITE, ...((k: V3[]) => (e > 0 ? k : [k[1], k[0], k[3], k[2]]) as [V3, V3, V3, V3])([[x + 0.5 * s, y - 0.1 + 0.08 * s, 0.21], [x + (0.5 + e * 0.12) * s, y - 0.1 + 0.08 * s, 0.21], [x + (0.5 + e * 0.38) * s, y - 0.1 + 0.42 * s, 0.21], [x + (0.5 + e * 0.12) * s, y - 0.1 + 0.36 * s, 0.21]]));
  q.box(WHITE, x + 0.46 * s, x + 0.54 * s, y - 0.1 + 0.05 * s, y - 0.1 + 0.42 * s, 0.2, 0.21);
  if (second) q.text(WHITE, second, w * 0.64, y - 0.95, h * 0.55, 0, 0.1, 6.4);
}
/** trusses that hold a sign over the roof */
function trusses(q: Part, w: number, y0: number, y1: number, n: number) {
  for (let i = 0; i < n; i++) {
    const x = 0.6 + (i * (w - 1.2)) / (n - 1);
    q.limb(STEEL, [x, y0, 0], [x, y1, -0.08], 0.045, 0.045, 5);
    q.limb(STEEL, [x, y0, -1.5], [x, y1 - 0.2, -0.1], 0.035, 0.035, 4);
    if (i + 1 < n) { const u = 0.6 + ((i + 1) * (w - 1.2)) / (n - 1); q.limb(STEEL, [x, y0 + 0.1, -0.05], [u, y0 + 0.75, -0.05], 0.025, 0.025, 4); q.limb(STEEL, [x, y0 + 0.75, -0.05], [u, y0 + 0.1, -0.05], 0.025, 0.025, 4); }
  }
  for (const y of [y0 + 0.05, y1 - 0.1, y0 + 0.9]) q.limb(STEEL, [0, y, -0.1], [w, y, -0.1], 0.03, 0.03, 4);
}

/** Schottenring wing: street level lies back under the storeys above; doors under a canopy on the left, a dark shop, a gate on the right */
function ringFront(p: Part) {
  const [x0, x1, z, back] = [7.44, 43.2, 1.4, -0.05];
  p.on([x0, z], [x1, z], (q, l) => cladding(q, l, 13));
  p.on([x0, 0], [x0, z], (q, l) => q.flat(STONE, 0, l, UNDER, EDGE, 0));
  p.on([x1, z], [x1, -0.8], (q, l) => q.flat(RENDER, 0, l, -1, EDGE + 0.05, 0));
  p.quad('#cfcfc6', [x0, UNDER, back - 0.3], [x1, UNDER, back - 0.3], [x1, UNDER, z], [x0, UNDER, z], 0.8);
  p.box(STEEL, x0, x1, UNDER, UNDER + 0.24, z - 0.02, z + 0.03);
  p.on([x0, back], [x1, back], (q, l) => {
    shops(q, 0, 2.6, 1, UNDER, 0.2);
    // hall of glass with four doors between dark pillars
    const [a, b] = [2.6, 17.4];
    q.flat(GRANITE, a, b, -1, 0.42, -1.6);
    q.box('#cdbb8a', a, b, 0.1, 0.42, -1.7, 0.1);
    q.quad('glow#f3e0a6', [a, UNDER - 0.02, -1.7], [b, UNDER - 0.02, -1.7], [b, UNDER - 0.02, 0], [a, UNDER - 0.02, 0], 0.9);
    for (let i = 0; i < 8; i++) {
      const w = (b - a) / 8;
      const c = a + (i + 0.5) * w;
      const door = i === 2 || i === 3 || i === 5 || i === 6;
      q.pane({ x: c, w: w - 0.05, lo: 0.42, hi: door ? 2.9 : 3.0 }, -1.6, '#b7a87a', door ? 2 : 1, 1, 0.06, '#8f8a68');
      q.pane({ x: c, w: w - 0.05, lo: 3.0, hi: UNDER }, -1.6, '#b7a87a', 1, 1, 0.05, '#8f8a68');
      if (door) for (const s of [-1, 1]) q.box('metal#d3cba9', c + s * 0.09 - 0.015, c + s * 0.09 + 0.015, 1.1, 2.0, -1.52, -1.48, true);
    }
    for (const x of [a, a + 5, a + 10, b - 0.5]) { q.box(GRANITE, x, x + 0.5, -1, UNDER, -1.6, 0.02, true); }
    q.on([a, -1.6], [a, 0], (r, k) => r.flat('#c7b98c', 0, k, 0, UNDER, 0.01));
    q.on([b, 0], [b, -1.6], (r, k) => r.flat('#c7b98c', 0, k, 0, UNDER, 0.01));
    // black polished slabs, shop windows, gate
    const s0 = b;
    q.flat(GRANITE, s0, s0 + 3.2, -1, UNDER, -0.02);
    q.flat(GRANITE, s0 + 12.8, l, -1, UNDER, -0.02);
    q.detail(0.03, () => { for (let k = 0; k < 13; k++) q.flat('#565c60', s0, s0 + 3.2, 0.3 + k * 0.35 - 0.007, 0.3 + k * 0.35 + 0.007, -0.012); });
    q.add((() => { const r = new Part(); shops(r, 0, 9.6, 3, UNDER, 0.24); return r; })(), s0 + 3.2, 0, -0.02);
    const g = s0 + 13.4;
    q.box('#15181a', g, g + 3.6, -1, 4.0, -0.02, 0.0);
    for (let i = 0; i < 4; i++) q.pane({ x: g + 0.45 + i * 0.9, w: 0.86, lo: 0.3, hi: 3.6 }, 0.01, '#2a2d2f', 1, 1, 0.07, '#3a4448');
    q.box('#4f5557', g - 0.15, g + 3.75, 4.0, 4.15, -0.02, 0.09);
  });
  // canopy over the doors: thin slab with a light underside on brackets
  const [c0, c1, d] = [9.6, 25.5, 4.4];
  p.box('#d9dad4', c0, c1, 4.12, 4.3, z - 0.1, d, true);
  p.box(STEEL, c0 - 0.03, c1 + 0.03, 4.08, 4.36, d - 0.05, d + 0.04, true);
  for (const x of [c0, c1]) p.box(STEEL, x - 0.04, x + 0.04, 4.08, 4.36, z, d, true);
  for (let i = 0; i < 6; i++) { const x = c0 + 1.3 + i * 2.66; p.limb(STEEL, [x, 5.6, z], [x, 4.33, d - 0.3], 0.03, 0.03, 4); p.quad('glow#f3e6b8', [x - 0.85, 4.1, z + 0.7], [x + 0.85, 4.1, z + 0.7], [x + 0.85, 4.1, d - 0.7], [x - 0.85, 4.1, d - 0.7]); }
  // round showcases under the canopy
  for (const x of [13.4, 18.8]) {
    p.lathe(STEEL, [[0.62, 0.2], [0.62, 0.32], [0.56, 0.34]], x, z + 0.95, 16);
    p.lathe('sky#8fb3ae', [[0.55, 0.32], [0.55, 2.55]], x, z + 0.95, 16);
    p.lathe(WHITE, [[0.6, 2.5], [0.62, 2.54], [0.62, 2.8], [0.56, 2.86], [0, 2.88]], x, z + 0.95, 16);
    for (let i = 0; i < 6; i++) { const a = i * 1.047; p.limb(WHITE, [x + Math.sin(a) * 0.57, 0.3, z + 0.95 + Math.cos(a) * 0.57], [x + Math.sin(a) * 0.57, 2.55, z + 0.95 + Math.cos(a) * 0.57], 0.022, 0.022, 4); }
    for (const y of [0.95, 1.65]) p.lathe(WHITE, [[0.56, y], [0.58, y + 0.01], [0.58, y + 0.05], [0.56, y + 0.06]], x, z + 0.95, 16);
  }
  glazed(p, [[x0, z], [x1 - 0.1, z]], EDGE, EAVE);
  p.on([x1 - 0.1, z - 0.75], [x1 - 0.1, -5.9], (q, l) => q.flat(RENDER, 0, l, EDGE, EAVE + 0.3, 0));
}

/** quay and lane: wing behind the tower */
function rearFronts(p: Part) {
  const [x0, x1, z0, z1] = [-8.6, 43.2, -45.1, -30.5];
  const [bx, bz] = [-6.9, -43.1];
  p.on([x0, z0], [x0, z1], (q, l) => cladding(q, l, 5));
  p.on([x1, z0], [x0, z0], (q, l) => cladding(q, l, 18));
  p.on([x0, z1], [-W0, z1], (q, l) => q.flat(STONE, 0, l, UNDER, EDGE, 0));
  p.on([x0 + 0.8, z1], [-W0, z1], (q, l) => q.flat(STONE, 0, l, EDGE, EAVE + 0.2, 0));
  // street level, set back
  p.on([bx, bz], [bx, z1 + 0.1], (q, l) => shops(q, 0, l, 5, UNDER));
  p.on([x1, bz], [bx, bz], (q, l) => shops(q, 0, l, 18, UNDER, 0.5));
  p.volume([[x0, z1], [bx, z1], [bx, bz], [x1, bz], [x1, z0], [x0, z0]], UNDER, UNDER, '#cfcfc6', null);
  p.quad('#cfcfc6', [x0, UNDER, z1], [x0, UNDER, z0], [bx, UNDER, z0], [bx, UNDER, z1], 0.8);
  p.quad('#cfcfc6', [bx, UNDER, bz], [bx, UNDER, z0], [x1, UNDER, z0], [x1, UNDER, bz], 0.8);
  p.run([[x1, z0], [x0, z0], [x0, z1]], [[0, UNDER], [0.03, UNDER], [0.03, UNDER + 0.24], [0, UNDER + 0.24]], STEEL);
  glazed(p, [[x1, z0], [x0, z0], [x0, z1]], EDGE, EAVE);
  // back of the tower beside the joint
  p.on([-W0, -28.47], [-7.44, -28.47], (q, l) => { q.flat(GRANITE, 0, l, -1, UNDER, 0); q.flat(STONE, 0, l, UNDER, FIRST + 7 * FLOOR - 2, 0); });
  // dark joint to the tower, with its row of small lights
  p.on([-W0, z1], [-W0, -28.47], (q, l) => {
    q.flat('#33383b', 0, l, -1, EAVE + 0.2, 0);
    for (let k = 0; k < 7; k++) q.pane({ x: l / 2, w: 0.55, lo: FIRST - 0.4 + k * FLOOR, hi: FIRST + 0.4 + k * FLOOR }, 0.01, '#6b7274', 1, 1, 0.05, '#7c8a90');
  });
}
const W0 = 6.7;

/** roofs of all wings, with signs, flags and solar panels */
function roofs(p: Part) {
  const sheet: Mat = 'seam#aeb3b0';
  const plane = (a: V3, b: V3, c: V3, d: V3) => p.quad(sheet, a, b, c, d);
  // Schottenring
  plane([7.44, EAVE + 0.12, 0.75], [43.2, EAVE + 0.12, 0.75], [43.2, 30, -5.9], [7.44, 30, -5.9]);
  plane([43.2, EAVE, -13.25], [7.44, EAVE, -13.25], [7.44, 30, -5.9], [43.2, 30, -5.9]);
  p.box(WHITE, 7.44, 43.2, EAVE - 0.05, EAVE + 0.14, -0.3, 0.8, true);
  p.box(STEEL, 7.44, 43.2, 29.94, 30.06, -6.1, -5.7, true);
  // plates of sheet metal with dark gutters between them
  const slope = (z: number) => EAVE + 0.12 + ((0.75 - z) / 6.65) * (30 - EAVE - 0.12);
  for (const x of [11.6, 15.9, 23.9, 31.9]) {
    p.quad('#626a69', [x - 0.42, slope(0.2) + 0.03, 0.2], [x + 0.42, slope(0.2) + 0.03, 0.2], [x + 0.42, slope(-5.5) + 0.03, -5.5], [x - 0.42, slope(-5.5) + 0.03, -5.5]);
    for (const s of [-0.46, 0.46]) p.limb(STEEL, [x + s, slope(0.2) + 0.03, 0.2], [x + s, slope(-5.5) + 0.03, -5.5], 0.05, 0.05, 4);
  }
  p.box('#c9cbc6', 12, 33.8, 29, 30.35, -8.2, -6.2, true);
  p.box('#b9bdb9', 16, 34, 28.6, 29.8, -12.8, -9.8, true);
  // rear
  plane([-8.0, EAVE + 0.2, -44.5], [-8.0, EAVE + 0.2, -31.0], [-3, 30, -37], [-3, 30, -37]);
  plane([43.2, EAVE + 0.2, -44.5], [-8.0, EAVE + 0.2, -44.5], [-3, 30, -37], [43.2, 30, -37]);
  plane([-8.0, EAVE + 0.2, -31.0], [-8.0, EAVE + 0.2, -30.5], [-3, 30, -37], [-3, 30, -37]);
  plane([-8.0, EAVE + 0.2, -30.5], [43.2, EAVE + 0.2, -30.5], [43.2, 30, -37], [-3, 30, -37]);
  p.quad(sheet, [-W0, EAVE + 0.2, -28.47], [W0, EAVE + 0.2, -28.47], [W0, EAVE + 0.2, -30.5], [-W0, EAVE + 0.2, -30.5]);
  p.run([[43.2, -44.55], [-8.05, -44.55], [-8.05, -30.5]], [[-0.4, EAVE - 0.05], [0.06, EAVE - 0.02], [0.08, EAVE + 0.2], [-0.2, EAVE + 0.24]], WHITE);
  for (const [a, b, c, d, y] of [[10.6, 16, -41.6, -39.9, 29.55], [17.2, 28.2, -41.6, -39.9, 29.55], [29.4, 36, -41.6, -39.9, 29.55], [21.2, 33.8, -37.6, -35.8, 30.0]] as number[][]) solar(p, a, b, c, d, y, 'x');
  p.box('#d3d4cf', -2.8, 6.2, 29, 30.9, -34.8, -31.2, true);
  p.box('#c1c4c0', 0.2, 5.4, 30.9, 31.7, -34.2, -32.2, true);
  for (const x of [1.2, 2.6]) p.lathe(STEEL, [[0.5, 31.7], [0.5, 31.95], [0.42, 32.0], [0, 32.0]], x, -33.2, 12);
  p.box('#b0b4b1', -2.2, 18.2, 29.6, 30.6, -38.6, -36.4, true);
  // taller cross wing
  p.volume([[34.8, -13.27], [43.2, -13.27], [43.2, -31], [34.8, -31]], 28, 33, '#c8cac6', RENDER);
  for (const [a, b, z0, z1] of [[34.78, 39.4, -13.27, -6.82], [34.85, 39.7, -36.74, -31]]) p.volume([[a, z1], [b, z1], [b, z0], [a, z0]], 28, 31.72, '#bfc3bf', RENDER);
  solar(p, 35.0, 38.2, -30.6, -13.7, 33.02, 'z');
  solar(p, 39.0, 42.4, -30.6, -13.7, 33.02, 'z');
  p.run([[34.8, -13.27], [43.2, -13.27], [43.2, -31], [34.8, -31]], [[0.05, 32.75], [0.12, 32.8], [0.12, 33.05], [-0.15, 33.08]], WHITE, true);
  p.box('#c9b478', 36.2, 39.2, 31.7, 33.6, -36.4, -33.6, true);
  p.limb('#6b7072', [36.6, 33.6, -35], [36.6, 36.4, -35], 0.05, 0.04, 5);
  // signs
  p.on([9.4, 0.4], [33.6, 0.4], (q, l) => { sign(q, 'VIENNA INSURANCE GROUP', l, 1.15, 29.85); trusses(q, l, 28.6, 30.4, 9); });
  p.on([-7.3, -43.2], [-7.3, -31.4], (q, l) => { sign(q, 'WIENER STÄDTISCHE', l, 0.86, 31.75, 'VIENNA INSURANCE GROUP'); trusses(q, l, 28.7, 32.0, 5); });
  p.on([9.3, -43.9], [-5.9, -43.9], (q, l) => { sign(q, 'WIENER STÄDTISCHE', l, 1.1, 31.6, 'VIENNA INSURANCE GROUP'); trusses(q, l, 28.7, 31.9, 7); });
  // two banners beside the tower
  for (const [x, z] of [[8.6, -1.2], [8.6, -3.8]]) {
    p.limb(WHITE, [x, 28.6, z], [x, 34.6, z], 0.045, 0.035, 6);
    const f = (u: number, y: number): V3 => [x + 0.04 + u * 1.15, y - u * u * 0.6, z + Math.sin(u * 4 + y) * 0.1 * u];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) {
      const [u, v, a, b] = [i / 4, (i + 1) / 4, 30.4 + j * 0.8, 31.2 + j * 0.8];
      const m: Mat = i > 0 && i < 3 && j === 3 ? RED : '#eceeed';
      p.quad(m, f(u, a), f(v, a), f(v, b), f(u, b)); p.quad(m, f(v, a), f(u, a), f(u, b), f(v, b), 0.92);
    }
  }
}

/** court between the wings: plain walls, and over street level a row of glass ridges */
function court(p: Part) {
  const [x0, x1, z0, z1] = [7.44, 34.8, -30.5, -13.1];
  p.on([x1, z1], [x0, z1], (q, l) => cladding(q, l, 9, RENDER, 5.2, EAVE + 0.1, false));
  p.on([x0, z0], [x1, z0], (q, l) => cladding(q, l, 9, RENDER, 5.2, EAVE + 0.2, false));
  p.on([x1, z0], [x1, z1], (q, l) => { cladding(q, l, 6, RENDER, 5.2, 28.6, false); });
  p.volume([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 5.4, 5.4, '#8c928f', null);
  // ridges run away from the Schottenring, with white gables towards it
  const [a, b, lo, hi] = [-29.4, -14.4, 5.45, 6.7];
  for (const x of [10.1, 12.6, 17.8, 20.4, 23.0, 25.4, 27.9, 32.8]) {
    const w = x === 27.9 ? 1.25 : 1.15;
    for (const s of [-1, 1]) {
      for (let k = 0; k < 10; k++) {
        const [u, v] = [b + ((a - b) * k) / 10 - 0.03, b + ((a - b) * (k + 1)) / 10 + 0.03];
        const c: [V3, V3, V3, V3] = s > 0 ? [[x + w, lo, u], [x + w, lo, v], [x, hi, v], [x, hi, u]] : [[x - w, lo, v], [x - w, lo, u], [x, hi, u], [x, hi, v]];
        p.quad(rnd(k, x) < 0.7 ? 'sky#7f9a97' : 'sky#5f7a7a', c[0], c[1], c[2], c[3], 0.92 + 0.14 * rnd(k, x + s));
      }
      p.limb(ALU, [x + s * w, lo + 0.02, b], [x + s * w, lo + 0.02, a], 0.05, 0.05, 4);
    }
    p.limb(ALU, [x, hi + 0.02, b], [x, hi + 0.02, a], 0.05, 0.05, 4);
    p.tri(WHITE, [x - w, lo, b + 0.01], [x + w, lo, b + 0.01], [x, hi, b + 0.01]);
    p.tri(WHITE, [x + w, lo, a - 0.01], [x - w, lo, a - 0.01], [x, hi, a - 0.01]);
  }
}

export function wings(): Part {
  const p = new Part();
  ringFront(p);
  rearFronts(p);
  roofs(p);
  court(p);
  return p;
}
