import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { rosette } from '../../heroes/ringOrnament';
import { COPPER, HOOD, PALE, SHEET, STONE, TRIM } from './plan';

/** St. Barbara: round-arched front between two piers, porch on columns, raking arcade, green tower. x 0 to 9.55 along the front, +z to the street. */
const PINK: Mat = '#e5d0ba';
const CREAM: Mat = '#e9e7d4';
const LINE: Mat = '#c6c7b0';
const SHADED: Mat = '#d8cfbc';
const BROWN: Mat = '#b89f7f';
const WOOD: Mat = '#7a4e36';
const GILT: Mat = 'metal#d9a93c';
const W = 9.55;
const M = W / 2;

const TOP = 24.3;
const PEAK = 26.35;

/** moulded arch on short legs round an opening */
function arched(p: Part, x: number, w: number, foot: number, spring: number, bands: Array<[number, number, number, Mat]>) {
  for (const [r0, r1, d, m] of bands) {
    p.arc(m, x, spring, w / 2 + r0, w / 2 + r1, 0, d, 0, Math.PI, 14);
    for (const s of [-1, 1]) p.box(m, Math.min(x + s * (w / 2 + r0), x + s * (w / 2 + r1)), Math.max(x + s * (w / 2 + r0), x + s * (w / 2 + r1)), foot, spring, 0, d);
  }
}
/** leaded church window */
function leaded(p: Part, w: Win, m: Mat = '#4a4640') {
  p.pane(w, -0.32, m, 2, 0, 0.07, '#39404a');
  p.detail(0.02, () => {
    for (let y = w.lo + 0.22; y < w.hi - 0.15; y += 0.22) p.box(m, w.x - w.w / 2, w.x + w.w / 2, y - 0.007, y + 0.007, -0.32, -0.3);
    for (let i = 1; i < 6; i++) p.box(m, w.x - w.w / 2 + (i * w.w) / 6 - 0.006, w.x - w.w / 2 + (i * w.w) / 6 + 0.006, w.lo, w.hi - w.w * 0.18, -0.32, -0.3);
  });
}
/** drop-shaped corbel */
const corbel = (p: Part, x: number, y: number, r: number, z = 0) => p.lathe(LINE, [[0, y - r * 3.4], [r * 0.45, y - r * 3], [r * 0.3, y - r * 2.6], [r * 0.7, y - r * 1.6], [r * 0.75, y - r * 1.2], [r, y - r * 0.7], [r, y]], x, z, 12);

export function church(p: Part) {
  const lower: Win[] = [2.35, M, 7.2].map((x) => ({ x, w: 1.26, lo: 6.7, hi: 9.95, arch: true }));
  const door: Win = { x: M, w: 1.55, lo: 0, hi: 3.75 };
  const side: Win[] = [1.95, 7.6].map((x) => ({ x, w: 0.82, lo: 1.95, hi: 4.35, arch: true }));
  p.wall(PINK, 0, W, -0.8, 5.4, [...side, door], 0, 0.4);
  p.wall(PINK, 0, W, 5.4, 12, lower, 0, 0.4);
  p.box(STONE, 0, M - 1.6, -0.8, 0.62, 0, 0.1); p.box(STONE, M + 1.6, W, -0.8, 0.62, 0, 0.1);
  for (const w of lower) {
    leaded(p, w);
    arched(p, w.x, w.w, w.lo, w.hi - w.w / 2, [[0, 0.08, 0.04, CREAM], [0.08, 0.2, 0.1, LINE], [0.2, 0.4, 0.05, CREAM], [0.4, 0.47, 0.12, LINE]]);
    p.box(HOOD, w.x - 0.95, w.x + 0.95, w.lo - 0.14, w.lo, 0, 0.18, true);
  }
  for (const x of [1.32, (2.35 + M) / 2, (M + 7.2) / 2, 8.22]) { p.box(LINE, x - 0.16, x + 0.16, 9.2, 9.34, 0, 0.16); p.box(CREAM, x - 0.12, x + 0.12, 9.08, 9.2, 0, 0.13); }
  for (const w of side) {
    leaded(p, w);
    arched(p, w.x, w.w, w.lo, w.hi - w.w / 2, [[0.02, 0.14, 0.08, LINE], [0.14, 0.26, 0.04, CREAM]]);
    p.box(HOOD, w.x - 0.62, w.x + 0.62, w.lo - 0.12, w.lo, 0, 0.15, true);
    // notice case
    p.box('#2f2d2a', w.x - 0.42, w.x + 0.42, 0.95, 1.7, 0, 0.09); p.box('#e9e6dc', w.x - 0.36, w.x + 0.36, 1.01, 1.64, 0.09, 0.094);
    for (let i = 0; i < 5; i++) p.box(['#7d6f8a', '#8a8f9a', '#a37c55', '#6f8a78', '#9a9488'][i], w.x - 0.32 + (i % 3) * 0.22, w.x - 0.14 + (i % 3) * 0.22, 1.36 - Math.floor(i / 3) * 0.3, 1.58 - Math.floor(i / 3) * 0.3, 0.094, 0.097);
  }
  // corbel arcade below the cornice between the storeys
  const n = 15;
  for (let i = 0; i < n; i++) {
    const x = 1.4 + ((W - 2.8) * (i + 0.5)) / n;
    const r = (W - 2.8) / n / 2;
    p.arc(LINE, x, 11.25, r * 0.66, r * 1.02, 0, 0.1, 0, Math.PI, 8);
    p.box(LINE, x - r - 0.045, x - r + 0.045, 11.02, 11.26, 0, 0.12, true);
  }
  p.box(LINE, 1.3, W - 1.3, 11.5, 11.72, 0, 0.11);
  p.box(LINE, W - 1.44, W - 1.35, 11.02, 11.26, 0, 0.12, true);
  // upper storey up to the gable
  const trio: Win[] = [{ x: 2.35, w: 0.72, lo: 13.0, hi: 15.2, arch: true }, { x: M, w: 1.2, lo: 12.95, hi: 16.1, arch: true }, { x: 7.2, w: 0.72, lo: 13.0, hi: 15.2, arch: true }];
  const pair: Win[] = [-0.44, 0.44].map((d) => ({ x: M + d, w: 0.76, lo: 17.4, hi: 19.75 }));
  p.wall(PINK, 0, W, 12, 16.7, trio, 0, 0.36);
  p.wall(PINK, 0, W, 16.7, 20.6, pair, 0, 0.36);
  p.wall(PINK, 0, W, 20.6, 22.6, []);
  p.tri(PINK, [0.9, 22.6, 0], [W - 0.9, 22.6, 0], [M, PEAK - 0.4, 0]);
  for (const s of [-1, 1]) p.tri(PINK, ...(s < 0 ? [[0.9, 22.6, 0], [M, PEAK - 0.4, 0], [0.9, TOP, 0]] : [[W - 0.9, 22.6, 0], [W - 0.9, TOP, 0], [M, PEAK - 0.4, 0]]) as [V3, V3, V3]);
  for (const w of trio) {
    p.pane(w, -0.28, WOOD, 2, 1, 0.07);
    const mid = w.x === M;
    arched(p, w.x, w.w, w.lo, w.hi - w.w / 2, mid ? [[0, 0.06, 0.03, CREAM], [0.06, 0.18, 0.1, LINE], [0.18, 0.38, 0.05, CREAM], [0.38, 0.48, 0.13, LINE]] : [[0, 0.06, 0.03, CREAM], [0.06, 0.2, 0.09, LINE], [0.2, 0.32, 0.05, CREAM]]);
    p.box(HOOD, w.x - w.w / 2 - 0.25, w.x + w.w / 2 + 0.25, w.lo - 0.12, w.lo, 0, 0.14, true);
  }
  // half columns that end in corbels, carrying the big arch over the pair of windows
  for (const s of [-1, 1]) {
    const x = M + s * 1.35;
    p.lathe(LINE, [[0.075, 15.0], [0.075, 20.35], [0.13, 20.42], [0.13, 20.52]], x, 0.02, 10, -Math.PI / 2, Math.PI / 2);
    corbel(p, x, 15.05, 0.19, 0.02);
    p.box(LINE, x - 0.15, x + 0.15, 18.9, 19.02, 0, 0.12);
    const u = M + s * 2.72;
    p.lathe(LINE, [[0.065, 14.1], [0.065, 22.2]], u + s * 0.6, 0.02, 10, -Math.PI / 2, Math.PI / 2);
    corbel(p, u + s * 0.6, 14.15, 0.17, 0.02);
    p.box(LINE, u + s * 0.6 - 0.13, u + s * 0.6 + 0.13, 16.4, 16.5, 0, 0.11);
    // blind niche beside the windows
    arched(p, M + s * 2.45, 0.62, 17.35, 19.9, [[0, 0.1, 0.09, LINE]]);
    p.box(CREAM, M + s * 2.45 - 0.31, M + s * 2.45 + 0.31, 17.35, 19.9, 0, 0.012); p.arc(CREAM, M + s * 2.45, 19.9, 0, 0.31, 0, 0.012, 0, Math.PI, 10);
    p.box(LINE, M + s * 2.45 - 0.45, M + s * 2.45 + 0.45, 17.24, 17.35, 0, 0.13, true);
  }
  p.arc(LINE, M, 20.5, 1.28, 1.43, 0, 0.11, 0, Math.PI, 26);
  p.arc(CREAM, M, 20.5, 1.12, 1.28, 0, 0.05, 0, Math.PI, 26);
  for (const w of pair) { p.pane(w, -0.24, WOOD, 2, 1, 0.07); p.surround(CREAM, w, 0, 0.1, 0.05, 0); }
  p.box(HOOD, M - 1.0, M + 1.0, 17.26, 17.4, 0, 0.17, true);
  // disc where the clock was, with a small light in it
  p.arc(CREAM, M, 23.0, 0, 0.72, 0, 0.02, 0, Math.PI * 2, 28);
  p.arc(LINE, M, 23.0, 0.66, 0.76, 0, 0.09, 0, Math.PI * 2, 28);
  p.box('#6b6256', M - 0.1, M + 0.1, 22.75, 23.2, 0.02, 0.026);
  p.box(LINE, M - 0.15, M + 0.15, 22.68, 22.74, 0.02, 0.07);
  // arcade climbing with the gable: colonnettes of growing length under small arches
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
    const x = M + s * (0.55 + i * 0.36);
    const y = PEAK - 0.75 - (Math.abs(x - M) / (M - 0.9)) * (PEAK - TOP);
    if (i > 0) {
      p.arc(LINE, x - s * 0.18, y - 0.2, 0.11, 0.18, 0, 0.12, 0, Math.PI, 8);
      p.box(CREAM, x - s * 0.18 - 0.18, x - s * 0.18 + 0.18, y - 0.03, y + 0.42, 0, 0.09);
    }
    const long = i === 2 ? 1.75 : 0.95;
    p.box(LINE, x - (i === 2 ? 0.11 : 0.05), x + (i === 2 ? 0.11 : 0.05), y - 0.2 - long, y - 0.18, 0, i === 2 ? 0.2 : 0.11, true);
    if (i === 2) { corbel(p, x, y - 0.2 - long, 0.24, 0.05); p.box(LINE, x - 0.18, x + 0.18, y - 1.05, y - 0.9, 0, 0.27, true); }
    else p.ball(LINE, [x, y - 0.22 - long, 0.05], 0.06, 6);
  }
  // piers at both sides, with lesenes in two storeys and a niche for a figure at the top
  for (const s of [0, 1]) {
    const [a, b] = s ? [W - 1.2, W] : [0, 1.2];
    const c = s ? W - 0.72 : 0.72;
    p.box(CREAM, a, b, 0.62, 11.8, 0, 0.16, true);
    p.box(CREAM, a, b, 12.2, TOP - 0.1, 0, 0.16, true);
    for (const [y0, y1] of [[1.1, 10.75], [12.75, 18.4]]) {
      p.box(PINK, c - 0.16, c + 0.16, y0, y1, 0.16, 0.17); p.arc(PINK, c, y1, 0, 0.16, 0.16, 0.17, 0, Math.PI, 10);
      for (const e of [-1, 1]) p.lathe(LINE, [[0.045, y0], [0.045, y1]], c + e * 0.2, 0.17, 8, -Math.PI / 2, Math.PI / 2);
      p.arc(LINE, c, y1, 0.16, 0.245, 0.16, 0.21, 0, Math.PI, 12);
    }
    // niche behind the figure, cream like the pier but in its own shade; its console below
    p.box(SHADED, c - 0.33, c + 0.33, 19.75, 22.0, 0.16, 0.175); p.arc(SHADED, c, 22.0, 0, 0.33, 0.16, 0.175, 0, Math.PI, 14);
    p.arc(LINE, c, 22.0, 0.33, 0.43, 0.16, 0.24, 0, Math.PI, 14);
    for (const e of [-1, 1]) p.box(LINE, c + e * 0.38 - 0.05, c + e * 0.38 + 0.05, 19.75, 22.0, 0.16, 0.24);
    p.lathe(LINE, [[0, 18.55], [0.09, 18.62], [0.07, 18.75], [0.17, 19.0], [0.16, 19.12], [0.28, 19.35], [0.3, 19.45], [0.36, 19.55], [0.36, 19.7], [0, 19.7]], c, 0.36, 14);
    // teeth and cornice go round the outer corner
    for (let i = 0; i < 6; i++) p.box(LINE, a + 0.08 + i * 0.2, a + 0.18 + i * 0.2, 23.0, 23.55, 0.16, 0.34, true);
    p.box(CREAM, a - 0.02, b + 0.02, 23.55, 23.75, 0, 0.36, true);
  }
  // cornice between the storeys and at the top
  for (const [d, y0, y1, m] of [[0.24, 11.75, 11.9, LINE], [0.34, 11.9, 12.04, CREAM], [0.42, 12.04, 12.16, HOOD]] as Array<[number, number, number, Mat]>) p.box(m, -0.04, W + d * 0.6, y0, y1, 0, d, true);
  p.quad(SHEET, [-0.04, 12.16, 0.42], [W + 0.25, 12.16, 0.42], [W + 0.1, 12.32, 0], [-0.04, 12.32, 0]);
  const rake: Pt2[] = [[-0.1, TOP], [1.35, TOP], [M, PEAK], [W - 1.35, TOP], [W + 0.1, TOP]];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [rake[i], rake[i + 1]];
    for (const [d, u, v, m] of [[0.3, -0.5, -0.3, LINE], [0.42, -0.3, -0.12, CREAM], [0.56, -0.12, 0.02, LINE], [0.62, 0.02, 0.1, '#7d857f']] as Array<[number, number, number, Mat]>) {
      p.quad(m, [a[0], a[1] + u, d], [b[0], b[1] + u, d], [b[0], b[1] + v, d], [a[0], a[1] + v, d]);
      p.quad(m, [a[0], a[1] + u, 0], [b[0], b[1] + u, 0], [b[0], b[1] + u, d], [a[0], a[1] + u, d], 0.85);
      p.quad(m, [a[0], a[1] + v, d], [b[0], b[1] + v, d], [b[0], b[1] + v, -1.2], [a[0], a[1] + v, -1.2]);
    }
  }
  for (const s of [-1, 1]) { const x = s < 0 ? -0.1 : W + 0.1; const q: V3[] = [[x, TOP - 0.5, 0], [x, TOP - 0.5, 0.42], [x, TOP + 0.1, 0.62], [x, TOP + 0.1, 0]]; if (s > 0) p.quad(CREAM, q[1], q[0], q[3], q[2]); else p.quad(CREAM, q[0], q[1], q[2], q[3]); }
  porch(p);
  entrance(p, door);
  tower(p);
}
/** gabled porch on two short columns */
function porch(p: Part) {
  const D = 2.0;
  for (const s of [-1, 1]) {
    const x = M + s * 1.28;
    for (const z of [D - 0.3]) {
      p.box(STONE, x - 0.3, x + 0.3, 0, 0.95, z - 0.3, z + 0.3, true);
      p.lathe(BROWN, [[0.24, 0.95], [0.26, 1.02], [0.2, 1.12], [0.18, 1.2], [0.17, 3.1], [0.2, 3.14], [0.17, 3.2], [0.2, 3.35], [0.29, 3.55], [0.3, 3.62]], x, z, 16);
      for (let k = 0; k < 8; k++) { const a = (k / 4) * Math.PI; p.ball(BROWN, [x + Math.sin(a) * 0.2, 3.4, z + Math.cos(a) * 0.2], [0.06, 0.13, 0.06], 7); }
      p.box(BROWN, x - 0.33, x + 0.33, 3.62, 3.8, z - 0.33, z + 0.33, true);
    }
    // beam back to the wall, with a small tooth frieze
    p.box(CREAM, x - 0.26, x + 0.26, 3.8, 4.75, 0, D, true);
    for (let i = 0; i < 9; i++) p.box(LINE, x + s * 0.26 - 0.03, x + s * 0.26 + 0.05, 4.45, 4.62, 0.12 + i * 0.21, 0.23 + i * 0.21, true);
    p.box(STONE, x - 0.2, x + 0.2, 0.6, 3.8, 0, 0.14);
    p.limb(STONE, [x + s * 0.6, 0.55, D - 0.1], [x + s * 0.6, 0.55, D + 0.1], 0.02, 0.02, 5);
  }
  // front arch in the gable
  const r = 1.02;
  const [g, h] = [1.85, 6.15];
  const roof = (x: number) => h - (Math.abs(x - M) / g) * (h - 4.85);
  for (let i = 0; i < 20; i++) {
    const at = (k: number): Pt2 => { const a = (k / 20) * Math.PI; return [M + Math.cos(a) * r, 3.95 + Math.sin(a) * r]; };
    const [a, b] = [at(i), at(i + 1)];
    p.quad(CREAM, [b[0], b[1], D], [a[0], a[1], D], [a[0], roof(a[0]), D], [b[0], roof(b[0]), D]);
    p.quad(BROWN, [...b, D], [...b, D - 0.5], [...a, D - 0.5], [...a, D], 0.8);
    p.quad(PINK, [b[0], b[1], D - 0.5], [a[0], a[1], 0], [a[0], a[1], D - 0.5], [b[0], b[1], 0], 0.7);
  }
  p.arc(LINE, M, 3.95, r, r + 0.13, D, D + 0.07, 0, Math.PI, 22);
  p.arc(BROWN, M, 3.95, r + 0.13, r + 0.2, D, D + 0.04, 0, Math.PI, 22);
  for (const s of [-1, 1]) {
    const [u, v] = s < 0 ? [M - 1.6, M - r] : [M + r, M + 1.6];
    p.quad(CREAM, [u, 3.8, D], [v, 3.8, D], [v, roof(v), D], [u, roof(u), D]);
    // roof of sheet metal with a moulded verge
    const e = M + s * (g + 0.08);
    const y = roof(M + g + 0.08);
    const q: V3[] = [[M, h + 0.12, -0.02], [M, h + 0.12, D + 0.28], [e, y + 0.12, D + 0.28], [e, y + 0.12, -0.02]];
    p.up(SHEET, q[0], q[1], q[2]); p.up(SHEET, q[0], q[2], q[3]);
    const under: V3[] = [[M, h, 0], [e, y, 0], [e, y, D + 0.24], [M, h, D + 0.24]];
    if (s > 0) p.quad(HOOD, under[3], under[2], under[1], under[0], 0.8); else p.quad(HOOD, under[0], under[1], under[2], under[3], 0.8);
    for (const [d, u, v, m] of [[0.2, -0.14, 0, LINE], [0.28, 0, 0.13, HOOD]] as Array<[number, number, number, Mat]>) {
      const f: V3[] = [[M, h + u, D + d], [e, y + u, D + d], [e, y + v, D + d], [M, h + v, D + d]];
      if (s > 0) p.quad(m, f[0], f[1], f[2], f[3]); else p.quad(m, f[1], f[0], f[3], f[2]);
    }
    p.box(HOOD, Math.min(e, e - s * 0.05), Math.max(e, e - s * 0.05), y - 0.02, y + 0.14, 0, D + 0.28, true);
  }
  // double cross on the ridge
  p.limb(GILT, [M, h + 0.1, D + 0.2], [M, h + 0.85, D + 0.2], 0.018, 0.018, 6);
  p.box(GILT, M - 0.15, M + 0.15, h + 0.55, h + 0.59, D + 0.18, D + 0.22, true); p.box(GILT, M - 0.09, M + 0.09, h + 0.7, h + 0.74, D + 0.18, D + 0.22, true);
  // steps
  for (let i = 0; i < 3; i++) p.box('#c3bba9', M - 1.75 + i * 0.12, M + 1.75 - i * 0.12, i * 0.15 - 0.2, 0.15 + i * 0.15, 0, D + 0.75 - i * 0.32, true);
  // lamp hung on a wire, flag beside the gable
  p.limb('#6f7f8a', [3.6, 7.35, 1.6], [3.6, 7.75, 1.6], 0.015, 0.015, 5);
  p.lathe('#8fa3b0', [[0.26, 7.1], [0.24, 7.2], [0.08, 7.32], [0.06, 7.4], [0, 7.42]], 3.6, 1.6, 14);
  p.ball('lamp#fff1d6', [3.6, 7.08, 1.6], [0.13, 0.1, 0.13], 10);
}
/** vestibule behind the door */
function entrance(p: Part, d: Win) {
  const [a, b, z] = [d.x - d.w / 2, d.x + d.w / 2, -2.5];
  const I: Mat = '#cbb99c';
  p.quad(I, [a, 0.45, -0.4], [a, 0.45, z], [a, d.hi, z], [a, d.hi, -0.4], 0.75);
  p.quad(I, [b, 0.45, z], [b, 0.45, -0.4], [b, d.hi, -0.4], [b, d.hi, z], 0.75);
  p.quad(I, [a, d.hi, -0.4], [a, d.hi, z], [b, d.hi, z], [b, d.hi, -0.4], 0.7);
  p.box('#a49a86', a, b, -0.2, 0.45, z, 0.02, true);
  p.pane({ x: d.x, w: d.w, lo: 0.45, hi: d.hi }, z, WOOD, 2, 2, 0.11);
  p.box('warm#ffdca0', d.x - 0.1, d.x + 0.1, d.hi - 0.32, d.hi - 0.12, -1.4, -1.2, true);
  for (const s of [-1, 1]) { // leaves folded back
    const x = s < 0 ? a : b;
    p.box(WOOD, Math.min(x, x - s * 0.06), Math.max(x, x - s * 0.06), 0.45, 3.5, -1.15, -0.42, true);
    for (const [y0, y1] of [[0.6, 1.5], [1.65, 3.35]]) p.box('#8d5d42', Math.min(x - s * 0.06, x - s * 0.085), Math.max(x - s * 0.06, x - s * 0.085), y0, y1, -1.05, -0.52, true);
  }
  // painted lunette over the door
  p.arc('#8d6a42', d.x, 3.95, 0, 0.86, 0.01, 0.03, 0, Math.PI, 18);
  p.arc(GILT, d.x, 3.95, 0.8, 0.88, 0.03, 0.05, 0, Math.PI, 18);
  rosette(p, GILT, d.x, 4.25, 0.03, 0.22, 0.03);
  p.box(STONE, a - 0.22, a, 0.45, 3.9, 0, 0.12); p.box(STONE, b, b + 0.22, 0.45, 3.9, 0, 0.12); p.box(STONE, a - 0.22, b + 0.22, 3.75, 3.95, 0, 0.14);
}
/** tower sheathed in green copper: four sides with louvres under small gables, slender spire */
function tower(p: Part) {
  const [cz, y0, y1, r] = [-2.3, 24.6, 30.4, 1.12];
  const A: Mat = '#7fae90', L: Mat = '#a9cdb4';
  for (let k = 0; k < 4; k++) {
    const q = new Part();
    const w: Win = { x: 0, w: 0.86, lo: y0 + 2.2, hi: y1 - 0.55, arch: true };
    q.wall(COPPER, -r, r, y0, y1, [w], r, 0.22);
    q.box('#3c4a42', -0.45, 0.45, w.lo - 0.02, w.hi, r - 0.26, r - 0.22);
    for (let y = w.lo + 0.06; y < w.hi - 0.1; y += 0.15) { const h = Math.min(0.43, y > w.hi - 0.43 ? Math.sqrt(Math.max(0, 0.185 - (y - w.hi + 0.43) ** 2)) : 1); q.quad('#5f8a70', [-h, y, r - 0.05], [h, y, r - 0.05], [h, y + 0.12, r - 0.2], [-h, y + 0.12, r - 0.2]); }
    q.box(A, -0.02, 0.02, w.lo, w.hi, r - 0.06, r - 0.02);
    q.arc(L, 0, w.hi - 0.43, 0.43, 0.56, r, r + 0.07, 0, Math.PI, 16);
    for (const s of [-1, 1]) { q.box(L, s * 0.495 - 0.065, s * 0.495 + 0.065, w.lo, w.hi - 0.43, r, r + 0.07); q.box(L, s * (r - 0.12) - 0.12, s * (r - 0.12) + 0.12, y0, y1, r, r + 0.08, true); }
    q.box(L, -r - 0.05, r + 0.05, w.lo - 0.28, w.lo - 0.1, r, r + 0.14, true);
    q.box(L, -r - 0.1, r + 0.1, y0, y0 + 0.5, r, r + 0.1, true);
    // gable with a row of hanging arches
    q.tri(COPPER, [-r, y1, r], [r, y1, r], [0, y1 + 1.35, r]);
    for (const s of [-1, 1]) {
      const v: V3[] = [[0, y1 + 1.45, r + 0.16], [s * (r + 0.18), y1 - 0.02, r + 0.16], [s * (r + 0.18), y1 - 0.22, r + 0.16], [0, y1 + 1.2, r + 0.16]];
      if (s > 0) q.quad(L, v[2], v[1], v[0], v[3]); else q.quad(L, v[1], v[2], v[3], v[0]);
      q.up(COPPER, [0, y1 + 1.45, r + 0.16], [s * (r + 0.18), y1 - 0.02, r + 0.16], [0, y1 + 1.45, 0]);
      for (let i = 0; i < 4; i++) { const x = s * (0.18 + i * 0.25); q.arc(L, x, y1 + 0.92 - i * 0.3, 0.075, 0.12, r, r + 0.07, 0, Math.PI, 8); }
    }
    q.arc(L, 0, y1 + 0.42, 0.12, 0.2, r, r + 0.06, 0, Math.PI * 2, 14);
    p.add(q, M, 0, cz, (k * Math.PI) / 2);
  }
  // spire of eight faces, with standing seams
  const tip = 38.3;
  const ring = (y: number, R: number): V3[] => Array.from({ length: 8 }, (_, i): V3 => [M + Math.sin(((i + 0.5) / 4) * Math.PI) * R, y, cz + Math.cos(((i + 0.5) / 4) * Math.PI) * R]);
  const [lo, hi] = [ring(y1 + 0.1, 1.24), ring(tip, 0.12)];
  for (let i = 0; i < 8; i++) {
    p.quad(COPPER, lo[i], lo[(i + 1) % 8], hi[(i + 1) % 8], hi[i]);
    p.limb(L, lo[i], hi[i], 0.035, 0.022, 5);
  }
  p.lathe('#5f7a68', [[0.12, tip - 0.1], [0.26, tip + 0.05], [0.24, tip + 0.18], [0.06, tip + 0.35], [0.05, tip + 0.5], [0, tip + 0.5]], M, cz, 12);
  p.ball(GILT, [M, tip + 0.62, cz], 0.14, 10);
  const bar = (x0: number, x1: number, y: number, h: number) => p.box(GILT, M + x0, M + x1, y, y + h, cz - 0.025, cz + 0.025, true);
  bar(-0.03, 0.03, tip + 0.7, 1.55); bar(-0.4, 0.4, tip + 1.45, 0.06); bar(-0.25, 0.25, tip + 1.85, 0.06);
  p.limb(GILT, [M - 0.2, tip + 1.1, cz], [M + 0.2, tip + 1.0, cz], 0.025, 0.025, 5);
}
