import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { backs } from '../heroes/backs';
import { litSkins, meshes, Part, type V3, type Win } from '../heroes/iconicKit';

/**
 * OPEC headquarters since 2009, between Helferstorferstraße, Hohenstaufengasse and Wipplingerstraße.
 * Plan with the slanting recess of the entrance: Vienna's building model; roof: its laser survey and orthophoto (data.wien.gv.at).
 * Axes, rows and window widths: "Wien - OPEC-Zentrale (a)" and "(b)" and the pictures of the portal by Bwag, "OPEC-building-01",
 * all on Wikimedia Commons; see reference/landmarks/opec/meta.json.
 */
const [W, S, E, N]: Pt2[] = [[-332.38, -920.55], [-314.19, -894.14], [-280.77, -919.07], [-298.01, -944.19]];
const STONE = '#d0c5b1';
const JOINT = '#bdb29f';
const FRAME = 'metal#4b4a4e';
const DARK = 'metal#3a3d43';
const GLASS = '#2f4650';
const SOFFIT = '#77797a';
const SHEET = 'seam#7f8c92';
/** wall top, foot of the caps, top and foot of the tall windows of the base */
const [TOP, CAP, BASE, FOOT] = [27.35, 6.12, 6.1, 1.4];
const SPLIT = 3.42;
const [ROW0, STEP, HIGH] = [10.02, 3.4, 3.04];

const hash = (a: number, b: number): number => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
const bell = (x: number, c: number, r: number): number => Math.max(0, 1 - ((x - c) / r) ** 2);

/** the frames grow and shrink along each row, and the swell wanders from storey to storey */
const wide = (i: number, row: number, seed: number, n: number): number => {
  const c = n * (0.3 + 0.42 * Math.sin(row * 1.35 + seed) ** 2);
  const v = Math.max(bell(i, c, 5.2), 0.86 * bell(i, (c + n * 0.55) % n, 4.2)) + (hash(i + seed * 9, row) - 0.5) * 0.22;
  return v > 0.72 ? 0.88 : v > 0.42 ? 0.7 : v > 0.12 ? 0.52 : 0.38;
};

/** metal frame that stands a little out of the wall, two lights, the lower one fixed, sill and screws */
function light(p: Part, o: Win, split: number, blind = false): void {
  const z = -0.2;
  const y = o.lo + (o.hi - o.lo) * split;
  p.pane({ ...o, lo: o.lo, hi: y }, z, FRAME, 1, 1, 0.07, GLASS);
  p.pane({ ...o, lo: y, hi: o.hi }, z, FRAME, 1, 1, 0.07, GLASS);
  const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
  p.box(FRAME, l, r, y - 0.07, y + 0.07, z, z + 0.08);
  for (const [a, b] of [[l - 0.015, l + 0.05], [r - 0.05, r + 0.015]]) p.box(FRAME, a, b, o.lo, o.hi, z, 0.035);
  p.box(FRAME, l - 0.015, r + 0.015, o.hi - 0.05, o.hi + 0.02, z, 0.035);
  // sill of folded sheet with a drip
  p.quad(FRAME, [l - 0.05, o.lo + 0.07, z], [l - 0.05, o.lo + 0.03, 0.09], [r + 0.05, o.lo + 0.03, 0.09], [r + 0.05, o.lo + 0.07, z]);
  p.box(FRAME, l - 0.05, r + 0.05, o.lo - 0.03, o.lo + 0.03, 0, 0.09);
  p.detail(0.03, () => { for (const x of [l + 0.1, r - 0.1]) for (const h of [y + 0.0, o.lo + 0.1]) p.box('#b9bcbf', x - 0.012, x + 0.012, h - 0.012, h + 0.012, z + 0.08, z + 0.1); });
  if (blind) p.flat('#d8d4c6', l + 0.07, r - 0.07, o.hi - (o.hi - y) * (0.3 + 0.5 * hash(o.x, o.lo)), o.hi - 0.07, z + 0.012, 0.9);
}

/** cube of dark sheet that juts out over each axis of the base */
const cap = (p: Part, x: number): void => { p.box(DARK, x - 0.34, x + 0.2, CAP - 0.04, CAP + 0.42, 0, 0.46, true); p.box(FRAME, x - 0.35, x + 0.21, CAP + 0.4, CAP + 0.43, 0, 0.47); };

interface Gap { x0: number; x1: number; y: number }

/** one street front with its rows of windows; `low` gives the windows of the base */
function front(p: Part, l: number, seed: number, axes: number[], gaps: Gap[], low: (i: number, x: number) => Win | null, broad = Infinity): void {
  for (let r = 0; r < 5 + 1; r++) {
    const lo = ROW0 - STEP + 0.02 + r * STEP + (r === 0 ? 0.36 : 0);
    const y0 = r === 0 ? CAP + 0.42 : ROW0 - STEP + r * STEP - 0.2;
    const y1 = r === 5 ? TOP : ROW0 + r * STEP - 0.2;
    const wins = axes.map((x, i): Win => ({ x, w: wide(i, r, seed, axes.length), lo, hi: r === 0 ? 9.72 : lo + HIGH }));
    p.wall(STONE, 0, l, y0, y1, wins, 0, 0.2);
    wins.forEach((o, i) => light(p, o, 0.36, hash(i * 3 + seed, r) < 0.16));
  }
  // base: openings for the doors cut it into stretches
  const wins = axes.map((x, i) => low(i, x)).filter((o): o is Win => !!o);
  let x = 0;
  for (const g of [...gaps, null]) {
    const e = g ? g.x0 : l;
    const here = wins.filter((o) => o.x > x && o.x < e);
    if (x >= broad) {
      // below the band of sheet these windows are twice as wide
      const wide = here.map((o): Win => ({ x: o.x - 0.17, w: o.w + 0.34, lo: o.lo, hi: SPLIT }));
      p.wall(STONE, x, e, 0.72, SPLIT, wide, 0, 0.2);
      p.wall(STONE, x, e, SPLIT, CAP + 0.42, here.map((o) => ({ ...o, lo: SPLIT })), 0, 0.2);
      wide.forEach((o) => light(p, o, 0.12));
      here.forEach((o) => { p.box(FRAME, o.x - o.w / 2, o.x + o.w / 2, SPLIT, SPLIT + 0.72, -0.2, -0.1); p.pane({ ...o, lo: SPLIT + 0.72 }, -0.2, FRAME, 1, 1, 0.07, GLASS); for (const k of [-1, 1]) p.box(FRAME, o.x + k * (o.w / 2 - 0.025) - 0.025, o.x + k * (o.w / 2 - 0.025) + 0.025, SPLIT, o.hi, -0.2, 0.035); });
    } else {
      p.wall(STONE, x, e, 0.72, CAP + 0.42, here, 0, 0.2);
      here.forEach((o) => light(p, o, o.hi - o.lo > 4 ? 0.42 : 0.3));
    }
    p.box(STONE, x, e, -0.6, 0.74, -0.2, -0.05);
    p.quad(STONE, [x, 0.72, 0], [x, 0.72, -0.05], [e, 0.72, -0.05], [e, 0.72, 0], 0.7);
    if (g) {
      const over = wins.filter((o) => o.x > g.x0 && o.x < g.x1);
      p.wall(STONE, g.x0, g.x1, g.y, CAP + 0.42, over, 0, 0.2);
      over.forEach((o) => light(p, o, 0.3));
      x = g.x1;
    }
  }
  axes.forEach((q) => cap(p, q));
  // fine joints between the slabs of the facing
  p.detail(0.02, () => { for (const y of [CAP + 0.5, 13.22, 20.02]) p.box(JOINT, 0, l, y, y + 0.02, -0.01, 0.004); });
}

const axes = (n: number, a: number, step: number): number[] => Array.from({ length: n }, (_, i) => a + i * step);

/** Helferstorferstraße: blade sign at the corner, hall of the entrance behind a slanting wall, name and canopy of glass */
function main(p: Part, l: number): void {
  const [a, b, h] = [13.43, 28.35, 3.37];
  const xs = axes(32, 0.95, (l - 1.9) / 31);
  const inside = (x: number) => x > a - 0.3 && x < b + 0.2;
  front(p, l, 1, xs, [{ x0: a, x1: b, y: h }], (_, x) => (inside(x) ? null : { x, w: 0.36, lo: FOOT, hi: BASE }), b);
  // the recess: eleven narrow windows up to its ceiling, the door in the short wall at its end, seen only from the west
  const q: Pt2[] = [[a, 0], [20.7, -3.78], [28.8, -3.78], [28.35, -0.66], [28.35, 0]];
  const row = (w: Part, len: number, list: number[]) => {
    const wins = list.map((x): Win => ({ x, w: 0.4, lo: 0.98, hi: h - 0.04 }));
    w.wall(STONE, 0, len, 0.68, h, wins, 0, 0.16);
    w.box(STONE, 0, len, 0.2, 0.7, -0.16, -0.05);
    w.quad(STONE, [0, 0.68, 0], [0, 0.68, -0.05], [len, 0.68, -0.05], [len, 0.68, 0], 0.7);
    wins.forEach((o) => {
      w.pane(o, -0.16, FRAME, 1, 1, 0.05, GLASS);
      w.box(FRAME, o.x - 0.25, o.x + 0.25, o.lo - 0.05, o.lo + 0.02, -0.16, 0.08);
      w.detail(0.03, () => { for (const k of [-0.1, 0.1]) w.box('#b9bcbf', o.x + k - 0.015, o.x + k + 0.015, o.lo + 0.03, o.lo + 0.07, -0.1, -0.08); });
    });
  };
  p.on(q[0], q[1], (w, len) => {
    const list = axes(6, 0.72, 1.4);
    row(w, len, list);
    emblem(w, '#1f86c4', list[0] + 0.7, 2.12, 0.5, 0.012, 0.045);
    // stacks of three letter boxes
    for (const k of [2, 3]) {
      const x = list[k] + 0.7;
      for (let i = 0; i < 3; i++) { w.box('#ddd9cc', x - 0.21, x + 0.21, 1.12 + i * 0.36, 1.46 + i * 0.36, 0, 0.03, true); w.detail(0.02, () => { for (const y of [0.05, 0.27]) w.box('#3a3d43', x + 0.18, x + 0.2, 1.12 + i * 0.36 + y, 1.15 + i * 0.36 + y, 0.03, 0.035); }); }
    }
  });
  p.on(q[1], q[2], (w, len) => {
    const list = axes(5, 0.6, 1.36);
    row(w, len, list);
    // dark notice board
    const x = list[0] + 0.68;
    w.box(DARK, x - 0.3, x + 0.3, 1.45, 2.65, 0, 0.12, true);
    w.box('glass#4a1626', x - 0.25, x + 0.25, 1.5, 2.6, 0.12, 0.125);
    w.box('#d9d6cf', x - 0.02, x + 0.2, 1.95, 2.2, 0.125, 0.13);
  });
  p.on(q[2], q[3], (w, len) => {
    // glazed double door between two fixed lights
    w.pane({ x: len / 2, w: len, lo: 2.62, hi: h }, -0.05, DARK, 3, 1, 0.07, GLASS);
    w.pane({ x: 0.32, w: 0.64, lo: 0.22, hi: 2.62 }, -0.05, DARK, 1, 1, 0.07, GLASS);
    w.pane({ x: len - 0.32, w: 0.64, lo: 0.22, hi: 2.62 }, -0.05, DARK, 1, 1, 0.07, GLASS);
    w.pane({ x: len / 2, w: len - 1.28, lo: 0.22, hi: 2.62 }, -0.05, DARK, 2, 1, 0.09, GLASS);
    w.box(DARK, 0, len, 2.56, 2.7, -0.05, 0.06);
    for (const k of [-1, 1]) w.detail(0.04, () => w.box('metal#c3c6c7', len / 2 + k * 0.12 - 0.018, len / 2 + k * 0.12 + 0.018, 0.75, 1.85, 0.06, 0.095));
  });
  p.on(q[3], q[4], (w, len) => w.flat(STONE, 0, len, 0.2, h, 0, 0.85));
  const flat = (m: string, y: number, up: boolean) => { for (const [i, j, k] of [[0, 1, 2], [0, 2, 4], [2, 3, 4]]) { const t = [i, j, k].map((n): V3 => [q[n][0], y, q[n][1]]); if (up) p.up(m, t[0], t[1], t[2]); else { const down = (t[1][2] - t[0][2]) * (t[2][0] - t[0][0]) < (t[1][0] - t[0][0]) * (t[2][2] - t[0][2]); p.tri(m, t[0], t[down ? 1 : 2], t[down ? 2 : 1], 0.8); } } };
  flat('#8d8a85', 0.215, true);
  flat('#b9b6a6', h, false);
  for (const [x, z] of [[17.6, -0.9], [19.6, -0.9], [21.6, -0.9], [23.6, -0.9], [25.6, -0.9], [27.4, -0.9], [20.6, -2.4], [22.6, -2.4], [24.6, -2.4], [26.6, -2.4]]) p.box('lamp#f3efe2', x - 0.16, x + 0.16, h - 0.04, h - 0.01, z - 0.08, z + 0.08, true);
  // camera in its white dome, post with bell and speaker on the pavement
  p.box('#e8e8e4', 26.7, 26.9, h - 0.22, h, -1.4, -1.2, true);
  p.lathe('#e8e8e4', [[0, h - 0.56], [0.1, h - 0.5], [0.13, h - 0.42], [0.16, h - 0.38], [0.1, h - 0.22]], 26.8, -1.3, 12);
  p.box('metal#232529', 16.1, 16.36, 0.2, 1.28, 0.35, 0.55, true);
  p.box('#4d5156', 16.16, 16.3, 1.02, 1.18, 0.55, 0.555);
  name(p, a - 0.12, b, h, xs.filter(inside));
  sign(p, 0.5);
}

/** name on a tall band of frosted glass over the hall; clear glass rises from its top edge, held by a rod in each axis */
function name(p: Part, x0: number, x1: number, y: number, rods: number[]): void {
  const [y1, out, rise] = [y + 0.44, 1.32, 0.4];
  p.box('#a9cdb9', x0, x1, y - 0.02, y1, 0.05, 0.075);
  p.box(DARK, x0, x1, y1 - 0.02, y1 + 0.02, 0, 0.06);
  p.text('#1d2a30', 'ORGANIZATION OF THE PETROLEUM EXPORTING COUNTRIES', (x0 + x1) / 2 + 0.05, y + 0.09, 0.26, 0.075, 0.02, 6.4);
  p.text('#1d2a30', 'HELFERSTORFERSTRASSE 17', x0 + 0.86, y + 0.07, 0.075, 0.075, 0.006, 6.2);
  p.detail(0.03, () => { for (const x of [x0 + 0.5, x0 + 0.75, x1 - 0.3, x1 - 0.6]) p.arc('metal#a9adb0', x, y + 0.3, 0, 0.028, 0.075, 0.095, 0, Math.PI * 2, 8); });
  const [i0, i1, o0, o1]: V3[] = [[x0, y1, 0.07], [x1, y1, 0.07], [x0, y1 + rise, out], [x1, y1 + rise, out]];
  p.quad('#93b3a5', o0, o1, i1, i0);
  p.quad('#e2f6ec', [i0[0], i0[1] - 0.02, i0[2]], [i1[0], i1[1] - 0.02, i1[2]], [o1[0], o1[1] - 0.02, o1[2]], [o0[0], o0[1] - 0.02, o0[2]]);
  p.box('#6f9484', x0, x1, y1 + rise - 0.022, y1 + rise + 0.002, out - 0.004, out + 0.004);
  // joints between the sheets, half way between the rods
  p.detail(0.02, () => { for (let i = 0; i + 1 < rods.length; i++) { const x = (rods[i] + rods[i + 1]) / 2; p.limb('#4f6c62', [x, y1 + 0.004, 0.07], [x, y1 + rise + 0.004, out], 0.006, 0.006, 4); } });
  for (const x of rods) {
    const at = (t: number, d = 0): V3 => [x, y1 + rise * t + d, 0.07 + (out - 0.07) * t];
    p.limb(DARK, at(0.02, 0.05), at(0.93, 0.05), 0.035, 0.03, 6);
    p.detail(0.04, () => { for (const t of [0.24, 0.93]) { const c = at(t, 0.05); p.box(DARK, x - 0.16, x + 0.16, c[1] - 0.02, c[1] + 0.02, c[2] - 0.03, c[2] + 0.03); for (const k of [-0.14, 0.14]) p.lathe('metal#a9adb0', [[0.03, c[1] - 0.04], [0.03, c[1] + 0.03], [0, c[1] + 0.03]], x + k, c[2], 7); } });
    p.limb('metal#a9adb0', at(0.93, 0.07), [x, 5.12, 0.03], 0.012, 0.012, 5);
    p.box('metal#8f8a82', x - 0.05, x + 0.05, 5.05, 5.19, 0, 0.04);
  }
}

/** the emblem, its four letters shaped from discs around a stem; r is half its width */
function emblem(p: Part, m: string, cx: number, cy: number, r: number, z0: number, z1: number): void {
  const [ry, dx, dy] = [0.3 * r / 0.5, 0.53 * r, 0.62 * r];
  const disc = (sx: number, sy: number, bite: number) => {
    const o: Pt2[] = [];
    // a bite out of the side turns the disc into an E or a C
    for (let i = 0; i < 28; i++) {
      const t = (i / 28) * Math.PI * 2;
      const k = Math.abs(Math.atan2(Math.sin(t), Math.cos(t))) < 0.42 ? 1 - bite : 1;
      o.push([cx + sx * dx + Math.cos(t) * r * 0.46 * k, cy + sy * dy + Math.sin(t) * ry * 0.94 * k]);
    }
    p.prism(m, o, z0, z1);
  };
  disc(-1, 1, 0); disc(1, 1, 0); disc(-1, -1, 0.3); disc(1, -1, 0.42);
  p.box(m, cx - 0.045 * r / 0.5, cx + 0.045 * r / 0.5, cy - 1.24 * r, cy + 1.2 * r, z0, z1);
}

/** dark box that stands out from the wall at the corner, the emblem on both faces */
function sign(p: Part, x: number): void {
  const [d, z0, z1, y0, y1] = [0.17, 0.14, 1.74, 4.55, 6.15];
  p.box(DARK, x - d, x + d, y0, y1, z0, z1, true);
  for (const y of [y0 + 0.3, y1 - 0.3]) p.box(DARK, x - 0.06, x + 0.06, y - 0.06, y + 0.06, 0, z0);
  for (const s of [-1, 1]) {
    const f = new Part();
    emblem(f, '#2b8fd0', 0, 0, 0.6, 0, 0.012);
    p.add(f, x + s * d, (y0 + y1) / 2, (z0 + z1) / 2, (s * Math.PI) / 2);
  }
}

/** Hohenstaufengasse: louvred gate, small staff door in a splayed recess */
function side(p: Part, l: number): void {
  const xs = axes(25, 0.62, (l - 1.82) / 24);
  const gate: Gap = { x0: 0.3, x1: 7.1, y: 3.35 };
  const door: Gap = { x0: xs[10] - 0.35, x1: xs[11] + 0.55, y: 3.2 };
  front(p, l, 2.3, xs, [gate, door], (i, x) => ({ x, w: i > 8 && i < 12 ? 0.46 : 0.34, lo: i < 6 ? 3.7 : i < 9 ? FOOT + 0.3 : i < 13 ? 3.55 : FOOT, hi: BASE }));
  p.box(DARK, gate.x0, gate.x1, 0.2, gate.y, -0.12, -0.08);
  p.detail(0.06, () => { for (let y = 0.3; y < gate.y; y += 0.1) p.quad(DARK, [gate.x0, y, -0.03], [gate.x1, y, -0.03], [gate.x1, y + 0.075, -0.08], [gate.x0, y + 0.075, -0.08]); });
  for (let i = 0; i <= 6; i++) { const x = gate.x0 + ((gate.x1 - gate.x0) * i) / 6; p.box(DARK, x - 0.03, x + 0.03, 0.2, gate.y, -0.08, 0); }
  recess(p, door, 1.1);
}

/** opening with smooth cheeks and a door of sheet at its back */
function recess(p: Part, g: Gap, d: number, roll = false): void {
  p.quad(STONE, [g.x0, 0.2, 0], [g.x0, 0.2, -d], [g.x0, g.y, -d], [g.x0, g.y, 0], 0.8);
  p.quad(STONE, [g.x1, 0.2, -d], [g.x1, 0.2, 0], [g.x1, g.y, 0], [g.x1, g.y, -d], 0.86);
  p.quad(STONE, [g.x0, g.y, -d], [g.x1, g.y, -d], [g.x1, g.y, 0], [g.x0, g.y, 0], 0.7);
  p.quad('#8d8a85', [g.x0, 0.215, 0], [g.x1, 0.215, 0], [g.x1, 0.215, -d], [g.x0, 0.215, -d]);
  p.flat(DARK, g.x0, g.x1, 0.2, g.y, -d);
  if (roll) { p.detail(0.06, () => { for (let y = 0.3; y < g.y - 0.1; y += 0.12) p.box('metal#5a5e63', g.x0 + 0.05, g.x1 - 0.05, y, y + 0.1, -d, -d + 0.03); }); return; }
  p.box('metal#66696c', g.x0 + 0.25, g.x1 - 0.25, 0.22, 2.4, -d, -d + 0.05);
  p.detail(0.05, () => p.box('metal#c3c6c7', g.x1 - 0.45, g.x1 - 0.41, 0.9, 1.5, -d + 0.05, -d + 0.1));
}

/** Wipplingerstraße: drive to the garage at the far end */
function park(p: Part, l: number): void {
  const xs = axes(24, 0.95, (l - 1.9) / 23);
  const g: Gap = { x0: l - 7.4, x1: l - 1.1, y: 3.0 };
  front(p, l, 4.1, xs, [g], (i, x) => ({ x, w: 0.34, lo: x > g.x0 - 0.2 ? 3.6 : FOOT, hi: BASE }));
  // the first windows from the corner widen below into a pair of tall lights
  for (let i = 0; i < 7; i++) if (xs[i]) p.box(FRAME, xs[i] - 0.3, xs[i] + 0.3, 3.3, 3.42, 0, 0.05);
  recess(p, g, 2.6, true);
}

/** strip of the ring roof between two offsets of the edge line, mitred at the two street corners */
function strip(p: Part, m: string, d0: number, y0: number, d1: number, y1: number, under = false): void {
  const row = (d: number): Pt2[] => ring(d);
  const [a, b] = [row(d0), row(d1)];
  for (let i = 0; i < 3; i++) {
    const q: [V3, V3, V3, V3] = [[a[i][0], y0, a[i][1]], [a[i + 1][0], y0, a[i + 1][1]], [b[i + 1][0], y1, b[i + 1][1]], [b[i][0], y1, b[i][1]]];
    if (under) p.quad(m, q[0], q[3], q[2], q[1], 0.75);
    else p.quad(m, ...q);
  }
}
/** eaves line W, S, E, N moved out by d; its ends stay on the firewall */
function ring(d: number): Pt2[] {
  const dir = (a: Pt2, b: Pt2): Pt2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const sides = [[W, S], [S, E], [E, N]].map(([a, b]) => { const u = dir(a, b); const n: Pt2 = [-u[1], u[0]]; return { a: [a[0] + n[0] * d, a[1] + n[1] * d] as Pt2, u }; });
  const cross = (s: typeof sides[0], t: typeof sides[0]): Pt2 => { const k = s.u[0] * t.u[1] - s.u[1] * t.u[0]; const v = ((t.a[0] - s.a[0]) * t.u[1] - (t.a[1] - s.a[1]) * t.u[0]) / k; return [s.a[0] + s.u[0] * v, s.a[1] + s.u[1] * v]; };
  const back = { a: N, u: dir(N, W) };
  return [cross(back, sides[0]), cross(sides[0], sides[1]), cross(sides[1], sides[2]), cross(sides[2], back)];
}

const COURT: Pt2[] = [[-312.96, -916], [-300.6, -924.56], [-307.2, -934.1], [-319.6, -925.6]];
const DECK = 31.2;

function roof(p: Part): void {
  // flat slab of dark sheet, thin at its rim, that juts out over the walls
  const out = 1.05;
  strip(p, SOFFIT, out, TOP + 0.24, 0, TOP, true);
  strip(p, DARK, out, TOP + 0.24, out, TOP + 0.42);
  strip(p, SHEET, out, TOP + 0.42, -2.7, 30.2);
  // seams of the sheet are in the texture; a gutter in shadow, then the inner slope
  strip(p, '#4c5358', -2.7, 30.2, -2.7, 29.95); strip(p, '#4c5358', -2.7, 29.95, -3.0, 29.95); strip(p, SHEET, -3.0, 29.95, -3.0, 30.4);
  strip(p, SHEET, -3.0, 30.4, -5.0, DECK + 0.35);
  strip(p, '#9b9c97', -5.0, DECK + 0.35, -5.0, DECK);
  p.volume([...ring(-5)].reverse(), DECK - 0.4, DECK, '#8e8676', null, [COURT]);
  // guard rail against falls: posts along the gutter
  const line = ring(-2.85);
  for (let i = 0; i < 3; i++) p.on(line[i], line[i + 1], (q, l) => { for (let x = 1; x < l - 0.6; x += 2.4) q.limb('metal#9ea3a6', [x, 30.0, 0], [x, 30.75, 0], 0.018, 0.018, 5); q.limb('metal#9ea3a6', [0.6, 30.72, 0], [l - 0.6, 30.72, 0], 0.012, 0.012, 5); });
  // firewall towards the house of the European Union
  p.on(N, W, (q, l) => {
    q.wall(STONE, 0, l, -0.5, 27.4, [], 0, 0);
    q.prism(STONE, [[0, 27.4], [l, 27.4], [l - 2.7, 30.2], [l - 5, DECK + 0.35], [5, DECK + 0.35], [2.7, 30.2]], -0.2, 0);
  });
  plant(p);
}

/** what the orthophoto shows on the deck, in metres along (-314.2, -894.1) → (-280.8, -919.1) and into the block */
function plant(p: Part): void {
  const ry = Math.atan2(S[1] - E[1], E[0] - S[0]);
  const at = (s: number, t: number): Pt2 => { const l = Math.hypot(E[0] - S[0], E[1] - S[1]); const u: Pt2 = [(E[0] - S[0]) / l, (E[1] - S[1]) / l]; return [S[0] + u[0] * s + u[1] * t, S[1] + u[1] * s - u[0] * t]; };
  const put = (s: number, t: number, draw: (q: Part) => void) => { const q = new Part(); draw(q); const [x, z] = at(s, t); p.add(q, x, DECK, z, ry); };
  const [cx, cz] = at(20.6, 11.6);
  p.plant(cx, cz, DECK, 13.2, 4.2, ry, 9, 3, 1.7);
  for (const [s, t] of [[14.2, 7.4], [18.6, 7.4], [36, 25]]) put(s, t, (q) => {
    q.box('#d9dbd8', -1.7, 1.7, 0, 0.3, -0.9, 0.9, true);
    const o: V3[] = [[-1.6, 0.3, 0.8], [1.6, 0.3, 0.8], [1.6, 0.3, -0.8], [-1.6, 0.3, -0.8]];
    o.forEach((a, i) => q.tri('sky#c9d6da', a, o[(i + 1) % 4], [0, 0.78, 0]));
  });
  put(9.6, 10.6, (q) => { q.box('#aab4b8', -2.6, 2.6, 0, 2.4, -2.4, 2.4, true); q.box(SHEET, -2.75, 2.75, 2.4, 2.55, -2.55, 2.55, true); for (const [x, z] of [[-1.4, -1], [0.4, 0.8], [1.5, -0.9]]) q.box('#d5d8d6', x - 0.5, x + 0.5, 2.55, 3.2, z - 0.4, z + 0.4, true); });
  put(31.4, 12.4, (q) => { q.box('#aab4b8', -2.4, 2.4, 0, 2.3, -2.2, 2.2, true); q.box(SHEET, -2.55, 2.55, 2.3, 2.45, -2.35, 2.35, true); });
  for (const [s, t, w, d, h] of [[7, 18, 2.4, 1.4, 1.5], [6.4, 21.6, 1.8, 3, 1.2], [9.4, 24, 1.2, 4.2, 1.4], [35.4, 17, 1.2, 1.2, 0.9], [34.6, 20.4, 1.6, 0.8, 1], [36, 13.6, 0.9, 0.9, 0.7], [33.4, 27, 1.3, 1.3, 1.1], [35.6, 28.2, 1.2, 1.2, 1.1]])
    put(s, t, (q) => { q.box('#cfd2ce', -w / 2, w / 2, 0.15, h, -d / 2, d / 2, true); q.box('#6e7272', -w / 2 + 0.1, w / 2 - 0.1, 0, 0.15, -d / 2 + 0.1, d / 2 - 0.1, true); q.lathe('#3a3f41', [[Math.min(w, d) * 0.36, h + 0.02], [0, h + 0.02]], 0, 0, 10); });
}

/** walls of the inner court, plain rows of windows; it reaches down to a floor above the hall */
function court(p: Part): void {
  const floor = 6.4;
  COURT.forEach((_, i) => {
    const [a, b] = [COURT[(i + 1) % 4], COURT[i]];
    p.on(a, b, (q, l) => {
      const n = Math.round(l / 1.9);
      for (let r = 0; r < 7; r++) {
        const y = floor + r * 3.4;
        const wins = r > 6 ? [] : Array.from({ length: n }, (_, k): Win => ({ x: ((k + 0.5) * l) / n, w: 1.25, lo: y + 0.8, hi: y + 2.9 }));
        q.wall('#d3cec4', 0, l, y, Math.min(DECK + 0.3, y + 3.4), wins.filter((o) => o.hi < DECK), 0, 0.18);
        wins.forEach((o) => o.hi < DECK && q.pane(o, -0.18, FRAME, 1, 1, 0.06, GLASS));
      }
      q.wall('#d3cec4', 0, l, floor + 23.8, DECK + 0.3, [], 0, 0.1);
      q.box('#9b9c97', 0, l, DECK + 0.25, DECK + 0.32, -0.28, 0.03, true);
    });
  });
  p.volume(COURT, floor - 0.2, floor, '#a7a59d', null);
}

export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  p.on(W, S, side);
  p.on(S, E, main);
  p.on(E, N, park);
  roof(p);
  court(p);
  const group = new THREE.Group();
  group.name = 'opec';
  group.add(...backs(meshes(p, data, 'context-2242'), 1));
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
