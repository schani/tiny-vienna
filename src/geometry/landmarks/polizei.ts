import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type V3, type Win } from '../heroes/iconicKit';

/**
 * Police headquarters, Schottenring 7–9.
 * Plan with the open entrance, set-back storey, court and heights: Vienna's building model and laser survey; roof: its orthophoto
 * (data.wien.gv.at). Front to the Ring, number of axes and rows, entrance, eagle, letters: "Bundespolizeidirektion Wien 02" and "04"
 * on Wikimedia Commons; see reference/landmarks/polizei/meta.json. The three other fronts continue the same frames.
 */
const [W, S, E, N]: Pt2[] = [[-500.53, -1001.56], [-474.84, -964.05], [-411.77, -1007.49], [-437.94, -1044.48]];
const PALE = '#f6ecd8';
const WORN = '#d3c4b0';
const SLIT = '#8f887c';
const GRANITE = 'granite#75706c';
const SEAM = '#4d4a49';
const BROWN = 'metal#5a3833';
const DARK = 'metal#33353a';
const GLASS = '#3b5258';
/** top of the granite, height of a storey, top of the frames, axes three metres apart */
const [BASE, ROW, TOP, AXIS] = [4.1, 3.6, 26.1, 3.0];
const hash = (a: number, b: number): number => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

/** cast frame of one window, foot at y = 0: splayed cheeks, steep sill with a lip, window far back; `kind` picks the curtains */
function frame(kind: number): Part {
  const p = new Part();
  const [o, w, lo, hi, d] = [1.13, 0.86, 0.22, 3.42, 0.72];
  const [a, b] = [1.12, 3.24];
  p.wall(PALE, -AXIS / 2, AXIS / 2, 0, ROW, [{ x: 0, w: o * 2, lo, hi }], 0, 0.02);
  for (const s of [-1, 1]) {
    const q: V3[] = [[s * o, lo, 0], [s * w, a, -d], [s * w, b, -d], [s * o, hi, 0]];
    if (s < 0) p.quad(PALE, q[0], q[1], q[2], q[3], 0.95); else p.quad(PALE, q[1], q[0], q[3], q[2], 0.95);
  }
  p.quad(WORN, [-o, lo, 0], [o, lo, 0], [w, a, -d], [-w, a, -d]);
  p.quad(PALE, [-w, b, -d], [w, b, -d], [o, hi, 0], [-o, hi, 0], 0.72);
  // lip that throws the rain off, with its drip in shadow
  p.box(PALE, -o - 0.13, o + 0.13, lo - 0.1, lo + 0.02, 0, 0.13);
  p.detail(0.04, () => p.box(SLIT, -o - 0.11, o + 0.11, lo - 0.135, lo - 0.1, 0, 0.05));
  p.detail(0.03, () => {
    p.box('metal#b9bab8', -w + 0.075, -w + 0.1, a + 0.08, b - 0.08, -d, -d + 0.05);
    p.box('metal#b9bab8', w - 0.1, w - 0.075, a + 0.08, b - 0.08, -d, -d + 0.05);
    p.box(BROWN, -w, w, a - 0.04, a + 0.03, -d, -d + 0.1);
  });
  // slats of cloth that hang from the head of the window
  const cloth = '#b9beb4';
  const strips = (x0: number, x1: number, y: number) => p.detail(0.05, () => { for (let x = x0; x < x1 - 0.05; x += 0.125) p.quad(cloth, [x, y, -d + 0.012], [x + 0.1, y, -d + 0.03], [x + 0.1, b - 0.08, -d + 0.03], [x, b - 0.08, -d + 0.012]); });
  if (kind === 1) strips(-w + 0.11, w - 0.1, a + 0.1);
  if (kind === 2) strips(-w + 0.11, -w + 0.75, a + 0.1);
  if (kind === 3) { strips(-w + 0.11, -w + 0.5, a + 0.1); strips(w - 0.5, w - 0.1, a + 0.1); }
  if (kind === 4) p.flat(cloth, -w + 0.11, w - 0.1, b - 0.75, b - 0.08, -d + 0.02);
  return p;
}

/** window of the granite storey: drawn-in frame of stone, narrow sill, slit for the air below */
function low(p: Part, x: number): void {
  const [o, w, lo, hi, a, b, d] = [1.1, 0.88, 1.95, 3.46, 2.14, 3.36, 0.34];
  p.quad(GRANITE, [x - o, lo, -0.06], [x - w, a, -d], [x - w, b, -d], [x - o, hi, -0.06], 0.95);
  p.quad(GRANITE, [x + w, a, -d], [x + o, lo, -0.06], [x + o, hi, -0.06], [x + w, b, -d], 0.95);
  p.quad(GRANITE, [x - o, lo, -0.06], [x + o, lo, -0.06], [x + w, a, -d], [x - w, a, -d]);
  p.quad(GRANITE, [x - w, b, -d], [x + w, b, -d], [x + o, hi, -0.06], [x - o, hi, -0.06], 0.6);
  p.pane({ x, w: w * 2, lo: a, hi: b }, -d, DARK, 1, 1, 0.05, '#46545a');
  p.box(GRANITE, x - o - 0.02, x + o + 0.02, lo - 0.02, lo + 0.05, -0.06, 0.05);
  // blinds behind the glass
  if (hash(x, 3) < 0.8) { const y = hash(x, 5) < 0.6 ? a + 0.06 : a + 0.5; p.flat('#a9b0a4', x - w + 0.06, x + w - 0.06, y, b - 0.05, -d + 0.012); p.detail(0.03, () => { for (let h = y; h < b - 0.06; h += 0.06) p.flat('#858d84', x - w + 0.06, x + w - 0.06, h, h + 0.012, -d + 0.018); }); }
  p.detail(0.05, () => { p.flat('#2c2b2c', x - 0.98, x + 0.98, 0.98, 1.24, 0.004); for (let k = 0; k <= 28; k++) p.box(GRANITE, x - 0.98 + k * 0.07 - 0.014, x - 0.98 + k * 0.07 + 0.014, 0.98, 1.24, 0, 0.012); });
}

interface Gap { x0: number; x1: number; draw: (p: Part, g: Gap) => void }

const kinds = [0, 1, 2, 3, 4].map((k) => { let made: Part | null = null; return () => (made ??= frame(k)); });

/** one front: `n` axes between plain strips at the corners */
function front(p: Part, l: number, n: number, seed: number, gaps: Gap[]): void {
  const c = (l - n * AXIS) / 2;
  const at = (i: number) => c + (i + 0.5) * AXIS;
  const y0 = BASE + 0.12;
  for (let r = 0; r < 6; r++)
    for (let i = 0; i < n; i++) p.add(kinds[Math.min(4, Math.floor(hash(i + seed, r * 3 + seed) * 5.6))](), at(i), y0 + r * ROW, 0);
  // panes are drawn one by one: each has its own room and its own light at night
  for (let r = 0; r < 6; r++) for (let i = 0; i < n; i++) p.pane({ x: at(i), w: 1.72, lo: y0 + r * ROW + 1.12, hi: y0 + r * ROW + 3.24 }, -0.72, BROWN, 1, 1, 0.075, GLASS);
  for (const [a, b] of [[0, c], [l - c, l]]) p.wall(PALE, a, b, y0, y0 + 6 * ROW, [], 0, 0);
  // beam over the granite with a deep shadow gap, rim of the roof
  p.box(SEAM, 0, l, BASE - 0.02, BASE + 0.12, -0.3, -0.07);
  p.quad(PALE, [0, y0, -0.1], [l, y0, -0.1], [l, y0, 0], [0, y0, 0], 0.6);
  p.wall(PALE, 0, l, y0 + 6 * ROW, TOP + 0.12, [], 0, 0);
  p.detail(0.025, () => {
    for (let i = 0; i <= n; i++) p.box(SLIT, c + i * AXIS - 0.012, c + i * AXIS + 0.012, y0, TOP + 0.1, -0.01, 0.003);
    for (const x of [c / 2, l - c / 2]) p.box(SLIT, x - 0.012, x + 0.012, y0, TOP + 0.1, -0.01, 0.003);
    for (let r = 1; r < 6; r++) for (let i = 0; i <= n; i++) p.box(SLIT, c + i * AXIS - 0.36, c + i * AXIS + 0.36, y0 + r * ROW - 0.01, y0 + r * ROW + 0.012, -0.01, 0.003);
  });
  // granite
  const free = Array.from({ length: n }, (_, i) => at(i)).filter((x) => !gaps.some((g) => x > g.x0 && x < g.x1));
  let x = 0;
  for (const g of [...gaps, null]) {
    const e = g ? g.x0 : l;
    const wins = free.filter((q) => q > x && q < e).map((q): Win => ({ x: q, w: 2.2, lo: 1.95, hi: 3.46 }));
    p.wall(GRANITE, x, e, -0.6, BASE, wins, 0, 0.06);
    p.detail(0.02, () => {
      for (const y of [0.62, 1.78, 3.62]) p.box(SEAM, x, e, y, y + 0.014, -0.01, 0.003);
      for (const { x: q } of wins) { for (const k of [-1.3, 1.3]) p.box(SEAM, q + k - 0.007, q + k + 0.007, 0.2, 3.62, -0.01, 0.003); for (const k of [-1.3, 0, 1.3]) p.box(SEAM, q + k - 0.007, q + k + 0.007, 3.62, BASE - 0.02, -0.01, 0.003); }
      if (!g || x === 0) for (const k of [1.2, 2.4]) { const q = g ? k : l - k; p.box(SEAM, q - 0.007, q + 0.007, 0.2, BASE - 0.02, -0.01, 0.003); }
    });
    if (g) { g.draw(p, g); x = g.x1; }
  }
  free.forEach((q) => low(p, q));
}

/** arms of the republic in bronze, half a metre high: single feathers, claws with sickle and hammer, broken chain */
function eagle(p: Part, x: number, y: number): void {
  const m = 'metal#3c3632';
  p.detail(0.05, () => {
    const at = (s: number, u: number, v: number, z: number): V3 => [x + s * u, y + v, z];
    p.limb(m, [x, y - 0.1, 0.03], [x, y + 0.1, 0.035], 0.07, 0.05, 8);
    p.limb(m, [x, y + 0.1, 0.035], [x, y + 0.21, 0.04], 0.034, 0.024, 8);
    p.ball(m, [x - 0.004, y + 0.225, 0.045], [0.03, 0.024, 0.024], 8);
    p.limb(m, [x - 0.02, y + 0.225, 0.045], [x - 0.052, y + 0.212, 0.045], 0.011, 0.004, 5);
    for (const s of [-1, 1]) {
      // shoulder, then quills that fan from level to steep
      p.limb(m, at(s, 0.05, 0.05, 0.035), at(s, 0.13, 0.15, 0.045), 0.03, 0.026, 7);
      for (let k = 0; k < 7; k++) {
        const t = 0.2 - k * 0.27;
        const [u, v] = [0.13 - k * 0.012, 0.15 - k * 0.022];
        const len = 0.14 - Math.abs(k - 2.4) * 0.007;
        p.limb(m, at(s, u, v, 0.03), at(s, u + Math.cos(t) * len, v + Math.sin(t) * len, 0.022), 0.0135, 0.007, 5);
        if (k < 5) p.limb(m, at(s, u - 0.02, v - 0.01, 0.045), at(s, u + Math.cos(t) * len * 0.5, v + Math.sin(t) * len * 0.5, 0.04), 0.013, 0.008, 5);
      }
      p.limb(m, at(s, 0.05, -0.09, 0.035), at(s, 0.11, -0.16, 0.04), 0.024, 0.014, 6);
      for (const a of [-0.5, 0.1, 0.7]) p.limb(m, at(s, 0.11, -0.16, 0.04), at(s, 0.11 + Math.cos(a) * 0.04, -0.17 + Math.sin(a) * 0.03, 0.05), 0.009, 0.004, 5);
      for (let k = 0; k < 2; k++) p.limb(m, at(s, 0.085 + k * 0.012, -0.15 - k * 0.03, 0.055), at(s, 0.075 + k * 0.012, -0.175 - k * 0.03, 0.055), 0.01, 0.01, 5);
      p.limb(m, [x, y - 0.1, 0.03], [x + s * 0.028, y - 0.235, 0.025], 0.016, 0.01, 5);
    }
    p.limb(m, [x, y - 0.1, 0.03], [x, y - 0.255, 0.028], 0.017, 0.01, 5);
    // sickle on the left, hammer on the right
    p.arc(m, x - 0.15, y - 0.155, 0.032, 0.044, 0.035, 0.05, 0.6, 5.2, 9);
    p.limb(m, [x + 0.1, y - 0.21, 0.045], [x + 0.17, y - 0.12, 0.045], 0.007, 0.007, 5);
    p.limb(m, [x + 0.15, y - 0.1, 0.045], [x + 0.19, y - 0.135, 0.045], 0.014, 0.014, 5);
    p.prism('#c8393b', [[x + 0.076, y + 0.06], [x - 0.076, y + 0.06], [x - 0.076, y - 0.02], [x - 0.045, y - 0.062], [x, y - 0.078], [x + 0.045, y - 0.062], [x + 0.076, y - 0.02]], 0.085, 0.108);
    p.box('#f0ece4', x - 0.075, x + 0.075, y - 0.018, y + 0.022, 0.1, 0.111);
  });
}

/** open hall of the entrance: two piers, glazed corners with notices, steps up to the doors */
function hall(p: Part, { x0, x1 }: Gap): void {
  const [h, d] = [BASE - 0.12, 5.35];
  const piers = [x0 + 2.45, x1 - 3.5];
  p.quad(GRANITE, [x0, 0.2, 0], [x0, 0.2, -d], [x0, h, -d], [x0, h, 0], 0.75);
  p.quad(GRANITE, [x1, 0.2, -d], [x1, 0.2, 0], [x1, h, 0], [x1, h, -d], 0.8);
  p.box(GRANITE, x0, x1, h, BASE, -0.35, 0);
  p.quad('#a9a59d', [x0, h, -d], [x1, h, -d], [x1, h, -0.35], [x0, h, -0.35], 0.75);
  p.quad('#7c7873', [x0, 0.215, 0], [x1, 0.215, 0], [x1, 0.215, -d], [x0, 0.215, -d]);
  p.detail(0.02, () => { for (let x = x0 + 1; x < x1; x += 1) p.quad(SEAM, [x, 0.222, 0], [x + 0.012, 0.222, 0], [x + 0.012, 0.222, -d], [x, 0.222, -d]); for (let z = 1; z < d; z++) p.quad(SEAM, [x0, 0.222, -z], [x1, 0.222, -z], [x1, 0.222, -z - 0.012], [x0, 0.222, -z - 0.012]); });
  for (const a of piers) p.box(GRANITE, a, a + 1.05, 0.2, h, -0.95, 0, true);
  // walls that part the corners from the middle
  const [m0, m1] = [piers[0] + 0.2, piers[1] + 0.85];
  p.box(GRANITE, m0 - 0.15, m0 + 0.15, 0.2, h, -d, -0.95, true);
  p.box(GRANITE, m1 - 0.15, m1 + 0.15, 0.2, h, -d, -0.95, true);
  for (const [a, b, side] of [[x0, m0 - 0.15, 0], [m1 + 0.15, x1, 1]]) {
    const w = b - a;
    p.pane({ x: (a + b) / 2, w, lo: 0.25, hi: h }, -1.7, DARK, 2, 1, 0.07, GLASS);
    p.box(DARK, a, b, 2.62, 2.72, -1.7, -1.6);
    p.box('#d8dad6', a + 0.2, a + 1.0, 1.1, 2.3, -1.66, -1.63);
    p.box('#2c5a94', a + 0.24, a + 0.96, 1.9, 2.26, -1.63, -1.625);
    p.detail(0.02, () => { p.text('#e8ece8', 'POLIZEI', a + 0.6, 2.02, 0.11, -1.625, 0.004); if (side) { p.box('#cfd4d6', a + 1.35, a + 2.1, 1.1, 2.3, -1.66, -1.63); for (let k = 0; k < 9; k++) p.box('#7a8086', a + 1.42, a + 2.0 - (k % 3) * 0.12, 1.25 + k * 0.1, 1.27 + k * 0.1, -1.63, -1.625); p.text('#2a3c58', 'BÜRGERINFORMATION', a + 0.6, 1.32, 0.05, -1.63, 0.004); } });
  }
  // five steps and the glazed doors
  const [s0, s1] = [m0 + 0.15, m1 - 0.15];
  for (let k = 0; k < 5; k++) p.box('#8d8984', s0, s1, 0.2, 0.36 + k * 0.16, -d, -2.1 - k * 0.32);
  const y = 1.0;
  const n = 5;
  const w = (s1 - s0) / n;
  p.pane({ x: (s0 + s1) / 2, w: s1 - s0, lo: 3.28, hi: h }, -4.6, DARK, n, 1, 0.07, GLASS);
  for (let i = 0; i < n; i++) {
    const c = s0 + (i + 0.5) * w;
    p.pane({ x: c, w, lo: y, hi: 3.28 }, -4.6, DARK, i % 2 ? 2 : 1, 1, 0.08, GLASS);
    if (i % 2) for (const s of [-1, 1]) p.detail(0.04, () => p.box('metal#b9bab8', c + s * 0.09 - 0.018, c + s * 0.09 + 0.018, 1.55, 2.45, -4.5, -4.46, true));
  }
  p.box(DARK, s0, s1, 3.2, 3.34, -4.6, -4.46);
  p.box(DARK, s0, s1, y, y + 0.14, -4.6, -4.5);
  for (const x of [s0 + 0.09, s1 - 0.09]) { p.limb('metal#b9bab8', [x, 1.25, -2.0], [x, 1.95, -3.5], 0.025, 0.025, 6); p.limb('metal#b9bab8', [x, 1.95, -3.5], [x, 1.95, -4.4], 0.025, 0.025, 6); }
  for (const x of [x0 + 1.2, s0 + 1.3, (s0 + s1) / 2, s1 - 1.3, x1 - 1.2]) for (const z of [-1.2, -3.2]) p.box('lamp#f2efe0', x - 0.3, x + 0.3, h - 0.05, h - 0.005, z - 0.09, z + 0.09, true);
  // arms and letters of bronze on both piers
  for (const a of piers) {
    const c = a + 0.525;
    eagle(p, c, 2.72);
    p.detail(0.03, () => {
      ['BUNDES-', 'POLIZEIDIREKTION', 'WIEN'].forEach((t, i) => p.text('metal#3c3632', t, c, 2.2 - i * 0.115, 0.062, 0, 0.02));
      p.box('metal#a4a6a5', c - 0.32, c + 0.32, 1.62, 1.84, 0, 0.015); p.box('metal#55585a', c - 0.3, c + 0.3, 1.64, 1.82, 0.015, 0.02);
      p.text('#1f2022', 'SICHERHEIT UND HILFE', c, 1.745, 0.035, 0.02, 0.003);
    });
  }
  // number plate on the wall to the right
  p.detail(0.03, () => { p.box('#e6e8e6', x1 + 0.28, x1 + 0.66, 2.98, 3.25, 0, 0.012); p.box('#1f2a55', x1 + 0.29, x1 + 0.65, 2.99, 3.24, 0.012, 0.016); p.text('#f0f1ee', '7-9', x1 + 0.47, 3.09, 0.11, 0.016, 0.003); p.text('#f0f1ee', 'SCHOTTENRING', x1 + 0.47, 3.03, 0.032, 0.016, 0.003); });
}

/** gate of the drive into the court */
function gate(p: Part, { x0, x1 }: Gap): void {
  const h = BASE - 0.3;
  const d = 0.7;
  p.box(GRANITE, x0, x1, h, BASE, -d, 0);
  p.quad(GRANITE, [x0, 0.2, 0], [x0, 0.2, -d], [x0, h, -d], [x0, h, 0], 0.75);
  p.quad(GRANITE, [x1, 0.2, -d], [x1, 0.2, 0], [x1, h, 0], [x1, h, -d], 0.8);
  p.quad('#7c7873', [x0, 0.215, 0], [x1, 0.215, 0], [x1, 0.215, -d], [x0, 0.215, -d]);
  p.flat(DARK, x0, x1, 0.2, h, -d);
  p.detail(0.06, () => { for (let y = 0.3; y < h - 0.05; y += 0.14) p.box('metal#565a5f', x0 + 0.05, x1 - 0.05, y, y + 0.12, -d, -d + 0.03); });
  p.box(DARK, (x0 + x1) / 2 - 0.05, (x0 + x1) / 2 + 0.05, 0.2, h, -d, -d + 0.08);
}

const UP: Pt2[] = [[-439.33, -1037.91], [-493.87, -1000.39], [-471.71, -968.0], [-416.66, -1005.86]];
const COURT: Pt2[] = [[-443.63, -1024.95], [-432.54, -1009.29], [-441.91, -1002.84], [-446.59, -999.62], [-448.41, -1002.26], [-456.77, -996.51], [-454.97, -993.87], [-459.7, -990.62], [-469.45, -983.9], [-480.61, -1000.2], [-476.34, -1003.13], [-473.23, -1005.26]];
const DECK = 29.9;

/** plain walls round the court, windows in bands, down to the yard */
function court(p: Part): void {
  COURT.forEach((a, i) => p.on(a, COURT[(i + 1) % COURT.length], yard));
  p.volume(COURT, 0, 0.21, '#7a7976', null);
}
function yard(q: Part, l: number): void {
  const n = Math.floor(l / 1.75);
  const wins = (y: number, h: number): Win[] => (n < 2 ? [] : Array.from({ length: n }, (_, k) => ({ x: ((k + 0.5) * l) / n, w: 1.2, lo: y, hi: y + h })));
  for (let r = 0; r < 8; r++) {
    const y = r ? BASE + (r - 1) * ROW : 0.1;
    const list = r > 6 ? wins(y + 0.9, 1.7) : r ? wins(y + 1.0, 2.0) : wins(1.7, 1.5);
    q.wall(r ? '#d9d3c6' : GRANITE, 0, l, y, r === 7 ? DECK + 0.35 : y + (r ? ROW : BASE - 0.1), list, 0, 0.16);
    list.forEach((o) => { q.pane(o, -0.16, BROWN, 1, 1, 0.06, GLASS); q.box('metal#8b8f90', o.x - 0.66, o.x + 0.66, o.lo - 0.05, o.lo, 0, 0.07); });
  }
  q.box('metal#8b8f90', 0, l, DECK + 0.33, DECK + 0.4, -0.3, 0.05, true);
  if (l > 8) for (const x of [0.5, l - 0.5]) q.limb('metal#8b8f90', [x, 0.2, 0.08], [x, DECK, 0.08], 0.05, 0.05, 6);
}

/** storey behind the edge of the roof: bands of windows between posts of sheet */
function upper(p: Part): void {
  UP.forEach((_, i) => p.on(UP[i], UP[(i + 1) % 4], (q, l) => {
    const n = Math.round(l / 1.5);
    const wins = Array.from({ length: n }, (_, k): Win => ({ x: ((k + 0.5) * l) / n, w: 1.22, lo: TOP + 1.0, hi: TOP + 2.75 })).filter((_, k) => k % 6 !== 5);
    q.wall('#c9c4b8', 0, l, TOP - 0.3, DECK + 0.45, wins, 0, 0.12);
    wins.forEach((o) => q.pane(o, -0.12, BROWN, 1, 1, 0.055, GLASS));
    q.box('metal#8b8f90', 0, l, DECK + 0.42, DECK + 0.52, -0.42, 0.06, true);
    q.box('metal#8b8f90', 0, l, TOP + 0.93, TOP + 1.0, 0, 0.08);
  }));
}

function roof(p: Part): void {
  p.volume([N, W, S, E], TOP - 0.3, TOP, 'slab#a9a69e', null, [UP]);
  // rim of cast stone with its joints, rail for the men who clean the windows
  for (const [a, b] of [[W, S], [S, E], [E, N], [N, W]] as [Pt2, Pt2][]) p.on(a, b, (q, l) => {
    q.quad(PALE, [0, TOP + 0.12, 0], [l, TOP + 0.12, 0], [l - 0.55, TOP + 0.12, -0.55], [0.55, TOP + 0.12, -0.55]);
    q.quad(PALE, [l - 0.55, TOP, -0.55], [0.55, TOP, -0.55], [0.55, TOP + 0.12, -0.55], [l - 0.55, TOP + 0.12, -0.55]);
    q.detail(0.05, () => { for (const z of [-0.85, -1.35]) q.box('metal#8b8f90', 1.4, l - 1.4, TOP + 0.02, TOP + 0.09, z - 0.03, z + 0.03, true); });
  });
  upper(p);
  p.volume(UP, DECK - 0.3, DECK, '#a39a8a', null, [COURT]);
  const [l, s] = [Math.hypot(E[0] - S[0], E[1] - S[1]), S];
  const u: Pt2 = [(E[0] - s[0]) / l, (E[1] - s[1]) / l];
  const ry = Math.atan2(-u[1], u[0]);
  const put = (x: number, z: number, y: number, draw: (q: Part) => void) => { const q = new Part(); draw(q); p.add(q, x, y, z, ry); };
  // two raised blocks of plant and lifts
  const box = (r: Pt2[], y: number) => { p.volume(r, DECK - 0.2, y, 'seam#8f9896', '#b9b6ac'); r.forEach((a, i) => { const o = area2(r) > 0 ? r : [...r].reverse(); p.on(o[i], o[(i + 1) % o.length], (q, w) => { q.box('metal#8b8f90', 0, w, y - 0.02, y + 0.1, -0.2, 0.06, true); if (w > 6) q.detail(0.08, () => { for (let k = 1; k * 4 < w; k++) for (let h = 0; h < 7; h++) q.box('metal#777c7d', k * 4 - 0.9, k * 4 + 0.9, DECK + 0.55 + h * 0.16, DECK + 0.65 + h * 0.16, 0, 0.05); }); }); }); };
  box([[-479.2, -1007.3], [-489.96, -999.9], [-473.66, -976.07], [-467.16, -980.55], [-469.45, -983.9], [-480.61, -1000.2], [-476.34, -1003.13]], 32.2);
  box([[-441.91, -1002.84], [-459.7, -990.62], [-456.33, -985.7], [-438.55, -997.93]], 32.2);
  box([[-476.1, -1009.43], [-479.2, -1007.3], [-476.34, -1003.13], [-473.23, -1005.26]], 33.5);
  helipad(p, ry);
  // coolers and air boxes of the north-western wing, masts
  for (const [x, z] of [[-471.6, -1010.4], [-466.8, -1013.7]]) p.plant(x, z, DECK, 4.6, 2.0, ry, 3, 1, 1.5);
  for (const [x, z] of [[-460.2, -1018.7], [-457.2, -1020.6], [-452.6, -1024.0], [-449.7, -1026.1]]) put(x, z, DECK, (q) => { q.box('#a9b3b5', -1.3, 1.3, 0.25, 1.7, -1.3, 1.3, true); q.box('#6e7272', -1.1, 1.1, 0, 0.25, -1.1, 1.1, true); q.box('metal#7c8486', -1.4, 1.4, 1.7, 1.78, -1.4, 1.4, true); });
  for (const [x, z, w, d, h] of [[-463.4, -1015.2, 1.4, 1.4, 1.2], [-441.6, -1028.2, 1.8, 1.0, 1.4]]) put(x, z, DECK, (q) => q.box('#b7b9b3', -w / 2, w / 2, 0, h, -d / 2, d / 2, true));
  for (const [x, z, y] of [[-480.9, -995.7, 32.2], [-470.8, -982.0, 32.2], [-474.6, -978.4, 32.2], [-458.2, -989.2, 32.2]]) p.add(mast(), x, y, z, ry);
}
const area2 = (r: Pt2[]): number => r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);

function mast(): Part {
  const p = new Part();
  p.limb('metal#9aa0a2', [0, 0, 0], [0, 4.6, 0], 0.06, 0.03, 6);
  for (const y of [2.6, 3.4, 4.2]) p.limb('metal#9aa0a2', [-0.6, y, 0], [0.6, y, 0], 0.015, 0.015, 5);
  for (const x of [-0.5, 0.5]) p.limb('metal#d5d7d5', [x, 2.5, 0.08], [x, 4.3, 0.08], 0.04, 0.04, 6);
  return p;
}

/** pale square with yellow border, H and the letters round it */
function helipad(p: Part, ry: number): void {
  const q = new Part();
  const [w, d, y] = [4.75, 5.5, 0.3];
  q.box('#cfc9ba', -w, w, 0, y, -d, d, true);
  const m = '#d8b32e';
  const mark = (x0: number, x1: number, z0: number, z1: number) => q.quad(m, [x0, y + 0.012, z1], [x1, y + 0.012, z1], [x1, y + 0.012, z0], [x0, y + 0.012, z0]);
  mark(-w, w, -d, -d + 0.22); mark(-w, w, d - 0.22, d); mark(-w, -w + 0.22, -d, d); mark(w - 0.22, w, -d, d);
  mark(-1.1, -0.7, -1.5, 1.5); mark(0.7, 1.1, -1.5, 1.5); mark(-0.7, 0.7, -0.2, 0.2);
  for (let k = 0; k < 8; k++) { const t = (k * Math.PI) / 4 + Math.PI / 8; const [c, s] = [Math.cos(t) * 2.9, Math.sin(t) * 2.9]; mark(c - 0.35, c + 0.35, s - 0.1, s + 0.1); }
  for (const x of [-w, w]) for (const z of [-d, 0, d]) q.lathe('glow#e8e2b0', [[0.09, y], [0.09, y + 0.12], [0, y + 0.16]], x * 0.97, z * 0.97, 8);
  p.add(q, -431.5, DECK, -1017.2, ry);
}

export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  const l = Math.hypot(E[0] - S[0], E[1] - S[1]);
  p.on(S, E, (q, w) => front(q, w, 23, 1, [{ x0: 31.15, x1: l - 31.17, draw: hall }]));
  p.on(W, S, (q, w) => front(q, w, 13, 2, []));
  p.on(E, N, (q, w) => front(q, w, 13, 3, []));
  p.on(N, W, (q, w) => front(q, w, 23, 4, [{ x0: w / 2 - 2.9, x1: w / 2 + 2.9, draw: gate }]));
  roof(p);
  court(p);
  const group = new THREE.Group();
  group.name = 'polizei';
  group.add(...meshes(p, data, 'context-1544'));
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
