import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { foliage } from '../../heroes/edgeKit';
import { smooth, strip, volute } from '../../heroes/palaceKit';
import { rosette, wreath } from '../../heroes/ringOrnament';
import { architrave, BASE, banded, belt, bracket, cornice, FOOT, GOLD, IRON, LEAD, lesene, line, low, mezzanine, peakHood, PINK, pipe, plate, shellHood, flowerHood, SHEET, tall, top, TOP, TRIM, UPPER } from './parts';
import { EAST, type Front, FRONTS, FUETTERER, length, OUTLINE, SQUARE } from './plan';
import { arms, DOOR, portal } from './portal';
import { wipplinger } from './wipp';

/** what one axis shows: S shell, F flowers, P climbing hood, R round hood, A part of a pair under the arms */
type Kind = 'S' | 'F' | 'P' | 'R' | 'A';
export interface Axis { x: number; kind: Kind; /** no openings in the stone storeys */ blind?: boolean; plain?: boolean }

/** pink storeys and stone storeys of one step of a front */
export function bay(p: Part, x0: number, x1: number, z: number, axes: Axis[], doors: Win[] = [], o: { rich?: boolean; line?: boolean; plain?: boolean; panels?: boolean } = {}) {
  const lower = axes.filter((a) => !a.blind);
  const holes: Win[] = [...doors];
  for (const a of lower) { if (!doors.some((d) => Math.abs(d.x - a.x) < 1)) holes.push(low(p, a.x, z, !o.panels)); holes.push(mezzanine(p, a.x, z, o.panels)); }
  banded(p, x0, x1, z, holes);
  const high = axes.map((a) => tall(p, a.x, z));
  const attic = axes.map((a) => top(p, a.x, z, o.plain));
  p.wall(PINK, x0, x1, BELT_TOP, 12.9, high, z, 0.3);
  p.wall(PINK, x0, x1, 12.9, 16.9, attic, z, 0.28);
  for (const a of axes) {
    if (a.kind === 'S') shellHood(p, a.x, z);
    if (a.kind === 'F') flowerHood(p, a.x, z);
    if (a.kind === 'P' || a.kind === 'R') peakHood(p, a.x, z, a.kind === 'R');
    if (!o.plain) for (const s of [-1, 1]) bracket(p, a.x + s * 0.88, z, o.rich);
  }
  if (o.line) line(p, x0, x1, z);
  if (!o.plain) architrave(p, [[x0, z], [x1, z]]);
}
const BELT_TOP = 6.1;

/** gable over a projection: raking moulding, sunk field, sheet roof that runs back into the slope */
export function gable(p: Part, x0: number, x1: number, z: number, rise: number, y = TOP - 0.02, back = 3.4) {
  const [m, a, b] = [(x0 + x1) / 2, x0 - 0.72, x1 + 0.72];
  const h = rise;
  p.tri(PINK, [x0, y, z + 0.03], [x1, y, z + 0.03], [m, y + h - 0.12, z + 0.03]);
  const rows: Array<[number, number, Mat]> = [[0.03, -0.42, TRIM], [0.12, -0.36, TRIM], [0.16, -0.26, TRIM], [0.52, -0.22, TRIM], [0.54, -0.06, TRIM], [0.68, 0.04, TRIM], [0.72, 0.1, LEAD], [0.76, 0.18, LEAD]];
  const slope = h / ((b - a) / 2);
  const at = ([d, u]: [number, number, Mat], k: 0 | 1 | 2): V3 => k === 1 ? [m, y + h + u, z + d] : [k ? b : a, y + u + 0.02, z + d];
  // under the level moulding nothing of the raking one shows
  for (const k of [0, 1] as const) for (let i = 0; i + 1 < rows.length; i++) p.quad(rows[i + 1][2], at(rows[i], k), at(rows[i], (k + 1) as 1 | 2), at(rows[i + 1], (k + 1) as 1 | 2), at(rows[i + 1], k));
  const last = rows[rows.length - 1];
  const [l, c, r] = [at(last, 0), at(last, 1), at(last, 2)];
  p.quad(SHEET, l, c, [c[0], c[1], z - back], [l[0], l[1], z - 0.1]);
  p.quad(SHEET, c, r, [r[0], r[1], z - 0.1], [c[0], c[1], z - back]);
  return slope;
}

/** oval light in a wreath of scrolls and leaves, in the gables towards the square */
function oval(p: Part, x: number, y: number, z: number) {
  const ring = (r: number, h: number, n = 28): Pt2[] => Array.from({ length: n }, (_, i): Pt2 => { const a = (i / n) * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * h]; });
  plate(p, '#262b2d', ring(0.3, 0.42), z, z + 0.02);
  p.detail(0.05, () => { p.box(TRIM, x - 0.025, x + 0.025, y - 0.42, y + 0.42, z, z + 0.06); });
  for (const [r, h, w, d] of [[0.36, 0.48, 0.13, 0.12], [0.5, 0.62, 0.12, 0.1]]) { const o = ring(r, h, 32); strip(p, TRIM, [...o, o[0]], new Array(33).fill(w), z, d); }
  for (const s of [-1, 1] as const) {
    const o = smooth([[0.45, 0.55], [0.75, 0.4], [0.82, 0.05], [0.68, -0.25], [0.95, -0.42], [1.25, -0.3], [1.28, -0.1], [1.1, -0.08]], 4).map(([u, v]): Pt2 => [x + s * u, y + v]);
    strip(p, TRIM, o, o.map((_, i) => 0.17 * (1 - 0.5 * (i / o.length))), z, 0.17);
    volute(p, TRIM, x + s * 0.4, y + 0.72, z, 0.15, s === 1 ? -1 : 1, 0.16, 1.6);
    foliage(p, TRIM, x + s * 1.75, y - 0.42, 1.1, 0.62, z + 0.02);
    p.detail(0.12, () => { for (const [u, v, r] of [[0.95, -0.08, 0.14], [0.6, -0.5, 0.14], [2.2, -0.5, 0.12], [0.85, 0.5, 0.12]]) rosette(p, TRIM, x + s * u, y + v, z + 0.07, r, 0.1); });
  }
  foliage(p, TRIM, x, y + 0.92, 0.9, 0.55, z + 0.03);
}

/** parapet behind the cornice, with a ledge for figures or a plain cap */
export function parapet(p: Part, x0: number, x1: number, z: number, y1: number, panels: number, posts: number[] = []) {
  p.box(TRIM, x0, x1, 17.2, y1 - 0.2, z - 0.85, z, true);
  p.box(TRIM, x0 - 0.04, x1 + 0.04, 17.4, 17.75, z - 0.85, z + 0.06, true);
  p.run([[x0, z - 0.85], [x0, z], [x1, z], [x1, z - 0.85]], [[0, y1 - 0.24], [0.05, y1 - 0.2], [0.07, y1 - 0.1], [0.16, y1 - 0.05], [0.16, y1]], TRIM);
  p.box(LEAD, x0 - 0.17, x1 + 0.17, y1 - 0.01, y1 + 0.03, z - 0.98, z + 0.17, true);
  const w = (x1 - x0) / panels;
  p.detail(0.06, () => { for (let i = 0; i < panels; i++) { const [a, b] = [x0 + i * w + 0.3, x0 + (i + 1) * w - 0.3]; for (const [c, d, e, f] of [[a, b, 17.95, 18], [a, b, y1 - 0.5, y1 - 0.45], [a, a + 0.05, 18, y1 - 0.5], [b - 0.05, b, 18, y1 - 0.5]]) p.box(TRIM, c, d, e, f, z, z + 0.035); } });
  for (const x of posts) { p.box(TRIM, x - 0.5, x + 0.5, 17.4, y1 - 0.2, z, z + 0.1); p.box(TRIM, x - 0.42, x + 0.42, y1, y1 + 0.3, z - 0.84, z + 0.02, true); p.box(TRIM, x - 0.48, x + 0.48, y1 + 0.24, y1 + 0.32, z - 0.9, z + 0.08, true); }
}
/** where the figures stand on the attic towards the square */
export const POSTS = [30.35, 33.4, 36.5, 39.92, 43.3, 46.4, 49.4];

function square(p: Part) {
  const st = SQUARE.steps;
  const half = 79.92;
  const flip = (l: Axis[]): Axis[] => l.map((a) => ({ ...a, x: half - a.x })).reverse();
  const B: Axis[] = [{ x: 8, kind: 'S' }, { x: 10.9, kind: 'F' }, { x: 13.8, kind: 'S' }];
  const C: Axis[] = [{ x: 17.95, kind: 'F' }, { x: 21.4, kind: 'A', blind: true }, { x: 24.16, kind: 'A', blind: true }, { x: 27.55, kind: 'F' }];
  const D: Win = { ...DOOR, x: 22.78 };
  bay(p, 0, 6, st[0].z, [{ x: 3.7, kind: 'F' }], [], { plain: false });
  bay(p, 6, 15.95, st[1].z, B, [], { line: true });
  bay(p, 15.95, 29.26, st[2].z, C, [D], { line: true });
  bay(p, 29.26, 36.13, st[3].z, [{ x: 31.9, kind: 'S' }, { x: 34.55, kind: 'F' }], [], { line: true, rich: true });
  bay(p, 36.13, 43.7, st[4].z, [{ x: 37.3, kind: 'S' }, { x: 39.92, kind: 'S' }, { x: 42.54, kind: 'S' }], [], { line: true, rich: true });
  bay(p, 43.7, 50.4, st[5].z, [{ x: 45.29, kind: 'F' }, { x: 47.94, kind: 'S' }], [], { line: true, rich: true });
  bay(p, 50.4, 64.05, st[6].z, flip(C), [{ ...D, x: half - D.x }], { line: true });
  bay(p, 64.05, 74.1, st[7].z, flip(B), [], { line: true });
  bay(p, 74.1, length(SQUARE), st[8].z, [{ x: 77.9, kind: 'F' }], []);
  // pale strips at the edges of the steps
  for (const [x, i] of [[6.42, 1], [15.5, 1], [29.68, 3], [35.75, 3], [36.52, 4], [43.3, 4], [44.05, 5], [49.98, 5], [64.5, 7], [73.65, 7]] as const) lesene(p, x, i === 3 || i === 4 || i === 5 ? 0.62 : 0.72, st[i].z);
  for (const [x, i] of [[0.2, 0], [81.2, 8]] as const) lesene(p, x, 0.4, st[i].z, 16.6);
  for (const [x, k] of [[22.78, 2], [half - 22.78, 6]] as const) {
    const q = new Part(); portal(q, 0); p.add(q, x, 0, st[k].z);
    arms(p, x, st[k].z);
    // enamel plates with a blue rim: the number on the right, the sign for it on the left (098203f0)
    for (const [s, big, small] of [[-1, 'N·', ''], [1, '11', 'JUDEN PLATZ']] as const) {
      const [u, d] = [x + s * 1.78, st[k].z];
      p.box('#27406f', u - 0.18, u + 0.18, 4.82, 5.12, d, d + 0.028); p.box('#f4f3ee', u - 0.155, u + 0.155, 4.845, 5.095, d + 0.028, d + 0.033);
      p.detail(0.03, () => { p.text('#1d2440', big, u, small ? 4.95 : 4.9, small ? 0.115 : 0.14, d + 0.034, 0); if (small) p.text('#1d2440', small, u, 4.87, 0.036, d + 0.034, 0); });
    }
  }
  // the date of the building's enlargement
  p.text('#c9a99a', 'MDCCLI', 3.7, 16.22, 0.26, st[0].z, 0.02, 7.4, true);
  gable(p, 6, 15.95, st[1].z, 2.15); oval(p, 10.97, 18.2, st[1].z + 0.03);
  gable(p, 64.05, 74.1, st[7].z, 2.15); oval(p, 69.07, 18.2, st[7].z + 0.03);
  parapet(p, 29.7, 50.0, 0.95, 19.45, 6, POSTS);
  for (const [x, i] of [[15.75 + 0.35, 2], [28.98, 2], [50.75, 6], [63.8, 6]] as const) pipe(p, x, st[i].z);
  plates(p, st[3].z);
  flags(p, 1.3, st[0].z);
  signs(p, 18.95 + 0.25, st[2].z);
}

/** street plates: white enamel, black letters, a rim */
function plateAt(p: Part, x: number, y: number, z: number, big: string, rim: Mat = '#1d1d1d', w = 1.02) {
  p.box('#f3f2ec', x - w / 2, x + w / 2, y - 0.24, y + 0.24, z, z + 0.035);
  p.detail(0.03, () => {
    for (const s of [-1, 1]) { p.box(rim, x - w / 2 + 0.03, x + w / 2 - 0.03, y + s * 0.205 - 0.012, y + s * 0.205 + 0.012, z + 0.035, z + 0.038); p.box(rim, x + s * (w / 2 - 0.04) - 0.012, x + s * (w / 2 - 0.04) + 0.012, y - 0.2, y + 0.2, z + 0.035, z + 0.038); }
    p.text('#1d1d1d', '1. STADT', x, y + 0.055, 0.085, z + 0.036, 0, 6.2);
    p.text('#1d1d1d', big, x, y - 0.14, 0.13, z + 0.036, 0, 6.2);
  });
}
function plates(p: Part, z: number) { plateAt(p, 30.45, 3.95, z + 0.045, 'JUDENPLATZ'); plateAt(p, 33.22, 3.95, z + 0.045, 'JORDANGASSE', '#1d1d1d', 1.06); }

/** four small flags in a holder over the plaque for historic buildings */
function flags(p: Part, x: number, z: number) {
  p.box('#eceae4', x - 0.36, x + 0.36, 3.02, 3.95, z + 0.05, z + 0.1);
  p.detail(0.03, () => { for (let i = 0; i < 6; i++) p.box('#7d8a8c', x - 0.27, x + 0.27 - (i % 3) * 0.05, 3.14 + i * 0.09, 3.16 + i * 0.09, z + 0.1, z + 0.103); p.text('#8a2f2a', 'W', x, 3.72, 0.13, z + 0.1, 0.005); });
  for (const [s, k] of [[-0.5, 0], [-0.2, 1], [0.2, 2], [0.5, 3]]) {
    const [a, b]: V3[] = [[x + s * 0.2, 3.98, z + 0.12], [x + s * 1.7, 4.95 + (k % 2) * 0.06, z + 0.62]];
    p.limb('#8f7a52', a, b, 0.014, 0.012, 5);
    // cloth hanging from the pole in folds: red, white, red
    const n = 8;
    const at = (t: number, v: number): V3 => { const u = 0.28 + t * 0.7; return [a[0] + (b[0] - a[0]) * u + Math.sin(v * 5 + k) * 0.03 * v, a[1] + (b[1] - a[1]) * u - v * 0.5 * (1 - 0.15 * Math.sin(t * 6)), a[2] + (b[2] - a[2]) * u + Math.sin(t * 9 + k * 2) * 0.05 * v]; };
    for (let i = 0; i < n; i++) for (const [c, d, m] of [[0, 0.33, '#b3262c'], [0.33, 0.67, '#efeeea'], [0.67, 1, '#b3262c']] as const) { const f: V3[] = [at(i / n, d), at((i + 1) / n, d), at((i + 1) / n, c), at(i / n, c)]; p.quad(m, f[0], f[1], f[2], f[3]); p.quad(m, f[3], f[2], f[1], f[0], 0.8); }
  }
}
/** board of the court beside the door, letter box on the other side */
function signs(p: Part, x: number, z: number) {
  p.box('#b04a45', x - 0.45, x + 0.45, 1.62, 1.94, z + 0.05, z + 0.075); p.box('#f1f0ec', x - 0.435, x + 0.435, 1.635, 1.925, z + 0.075, z + 0.085);
  p.detail(0.02, () => { p.text('#2b2b2b', 'VERWALTUNGSGERICHTSHOF', x, 1.695, 0.047, z + 0.086, 0, 6.2); p.box('#3b3b3b', x - 0.012, x + 0.012, 1.8, 1.89, z + 0.085, z + 0.088); for (const s of [-1, 1]) p.box('#3b3b3b', x + s * 0.03 - 0.018, x + s * 0.03 + 0.018, 1.83, 1.885, z + 0.085, z + 0.088); });
  p.box('#d3b22d', 26.12, 26.68, 0.95, 1.6, z + 0.05, z + 0.3); p.box('#c7a627', 26.08, 26.72, 1.6, 1.68, z + 0.05, z + 0.34); p.box('#22221f', 26.2, 26.6, 1.44, 1.48, z + 0.3, z + 0.305); p.box('#f0eee6', 26.28, 26.52, 1.12, 1.34, z + 0.3, z + 0.304);
}

/** wrought bracket with a hanging lantern */
export function lantern(p: Part, x: number, y: number, z: number) {
  p.detail(0.05, () => {
    p.box(IRON, x - 0.05, x + 0.05, y - 0.5, y + 0.3, z, z + 0.03);
    p.limb(IRON, [x, y, z], [x, y + 0.12, z + 1.0], 0.02, 0.016, 6);
    p.curve(() => { const o: V3[] = Array.from({ length: 13 }, (_, i): V3 => { const a = (i / 12) * Math.PI * 0.5; return [x, y - 0.45 + Math.sin(a) * 0.52, z + 0.02 + (1 - Math.cos(a)) * 0.85]; }); for (let i = 0; i < 12; i++) p.limb(IRON, o[i], o[i + 1], 0.013, 0.013, 5); });
    p.limb(IRON, [x, y + 0.12, z + 1], [x, y - 0.02, z + 1], 0.01, 0.01, 5);
    p.lathe(IRON, [[0.19, y - 0.2], [0.21, y - 0.18], [0.12, y - 0.08], [0.05, y - 0.03], [0.02, y]], x, z + 1, 6);
    p.lathe('lamp#efe6cf', [[0.1, y - 0.62], [0.17, y - 0.2]], x, z + 1, 6);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; p.limb(IRON, [x + Math.cos(a) * 0.102, y - 0.62, z + 1 + Math.sin(a) * 0.102], [x + Math.cos(a) * 0.173, y - 0.2, z + 1 + Math.sin(a) * 0.173], 0.009, 0.009, 4); }
    p.lathe(IRON, [[0, y - 0.7], [0.04, y - 0.68], [0.1, y - 0.62]], x, z + 1, 6);
  });
}

/** small round-headed door in the stone storeys */
export function sideDoor(p: Part, x: number, z: number): Win {
  const w: Win = { x, w: 1.45, lo: FOOT, hi: 2.75, arch: true };
  p.surround(TRIM, { ...w, lo: 0 }, z, 0.26, 0.09, 0);
  p.box('#4a3024', x - 0.72, x + 0.72, FOOT, 2.03, z - 0.3, z - 0.22);
  for (const s of [-1, 1]) for (const [a, b] of [[0.2, 0.85], [1.0, 1.9]]) { p.box('#573a2b', x + s * 0.37 - 0.24, x + s * 0.37 + 0.24, a, b, z - 0.22, z - 0.18); p.box('#4a3024', x + s * 0.37 - 0.16, x + s * 0.37 + 0.16, a + 0.08, b - 0.08, z - 0.18, z - 0.165); }
  p.pane({ x, w: 1.45, lo: 2.05, hi: 2.75, arch: true }, z - 0.26, '#4a3024', 2, 1, 0.07);
  p.ball(GOLD, [x + 0.08, 1.02, z - 0.14], 0.035, 7);
  return w;
}

/** Fütterergasse and, alike as far as the survey tells, the short side towards the south-east */
function side(p: Part, f: Front, axes: number[][], door: number, gild: boolean, panels = false) {
  const st = f.steps;
  const l = length(f);
  st.forEach((s, i) => {
    const x1 = i + 1 === st.length ? l : s.to;
    const mid = i === 1;
    const list = axes[i].map((x, k): Axis => ({ x, kind: mid && k % 2 ? 'R' : 'P' }));
    const d = list.filter((a) => Math.abs(a.x - door) < 0.5).map((a) => sideDoor(p, a.x, s.z));
    bay(p, s.from, x1, s.z, list, d, { rich: mid, plain: !mid, panels });
  });
  const m = st[1];
  const c = (m.from + m.to) / 2;
  const w = (axes[1][1] - axes[1][0]) * 1.5 + 0.1;
  for (const x of [m.from + 0.42, c - w, c + w, m.to - 0.42]) lesene(p, x, 0.66, m.z);
  gable(p, c - w - 0.4, c + w + 0.4, m.z, 2.3);
  // arms in the gable, gilt field and crown
  const q = new Part();
  q.ball(gild ? GOLD : TRIM, [0, 0.72, 0.12], [0.36, 0.46, 0.14], 14);
  strip(q, TRIM, smooth([[0, 0.12], [0.44, 0.34], [0.54, 0.75], [0.4, 1.14], [0, 1.22], [-0.4, 1.14], [-0.54, 0.75], [-0.44, 0.34], [0, 0.12]], 4), new Array(33).fill(0.16), 0.03, 0.2);
  for (const s of [-1, 1] as const) { foliage(q, TRIM, s * 1.25, 0.42, 1.3, 0.75, 0.02); volute(q, TRIM, s * 0.62, 1.06, 0, 0.18, s, 0.2, 1.6); foliage(q, TRIM, s * 2.5, 0.26, 1.2, 0.5, 0.02); }
  wreath(q, gild ? GOLD : TRIM, 0, 1.36, 0.1, 0.2, 0.05);
  p.add(q, c, 17.36, m.z + 0.03);
  parapet(p, m.from + 0.3, c - w - 1.1, m.z - 0.25, 19.0, 2);
  parapet(p, c + w + 1.1, m.to - 0.3, m.z - 0.25, 19.0, 2);
}

const evenly = (c: number, step: number, n: number) => Array.from({ length: n }, (_, i) => c + (i - (n - 1) / 2) * step);
export function fronts(p: Part) {
  p.on(SQUARE.a, SQUARE.b, (q) => square(q));
  p.on(FUETTERER.a, FUETTERER.b, (q) => {
    side(q, FUETTERER, [[3.1, 8.0], evenly(22.94, 3.25, 7), [38.4, 43.5]], 32.69, true);
    pipe(q, 35.35, 0);
    lantern(q, 41.1, 3.3, 0.05); lantern(q, 27.8, 3.3, 0.41); lantern(q, 8 - 2.5, 3.3, 0.1);
    plateAt(q, 45.75, 3.95, 0.05, 'FÜTTERERGASSE', '#a22d2a', 1.2);
  });
  p.on(EAST.a, EAST.b, (q) => {
    side(q, EAST, [[3.2, 7.7], evenly(22.15, 3.1, 7), [36.6, 39.85, 43.1]], 43.1, false, true);
    // cartouche over the small door at the corner of Wipplingerstraße, lantern on its long arm
    const z = EAST.steps[2].z;
    const c = new Part();
    plate(c, TRIM, smooth([[0, 0], [0.4, 0.1], [0.5, 0.42], [0.36, 0.78], [0, 0.88], [-0.36, 0.78], [-0.5, 0.42], [-0.4, 0.1], [0, 0]], 4).slice(0, -1), 0, 0.2);
    c.ball(TRIM, [0, 0.44, 0.18], [0.3, 0.34, 0.12], 12);
    for (const s of [-1, 1] as const) { volute(c, TRIM, s * 0.46, 0.84, 0, 0.2, s, 0.34, 1.7); volute(c, TRIM, s * 0.42, 0.04, 0, 0.16, s === 1 ? -1 : 1, 0.28, 1.6); foliage(c, TRIM, s * 0.72, 0.3, 0.7, 0.8, 0.02); }
    foliage(c, TRIM, 0, 0.92, 0.8, 0.4, 0.12);
    q.add(c, 43.1, 2.68, z + 0.04);
    lantern(q, 35.2, 3.3, z);
  });
  // the steps of the outline show their sides
  FRONTS.forEach((f) => p.on(f.a, f.b, (q) => f.steps.forEach((s, i) => {
    const t = f.steps[i + 1];
    if (!t || Math.abs(t.z - s.z) < 0.02) return;
    const x = s.to;
    for (const [m, y0, y1] of [[BASE, FOOT, 6.5], [PINK, UPPER - 0.3, 17.2]] as const) if (t.z > s.z) q.quad(m, [x, y0, s.z - 0.02], [x, y0, t.z], [x, y1, t.z], [x, y1, s.z - 0.02], 0.94); else q.quad(m, [x, y0, s.z], [x, y0, t.z - 0.02], [x, y1, t.z - 0.02], [x, y1, s.z], 0.94);
  })));
  // all the way round in one piece, so that every corner is mitred
  belt(p, OUTLINE);
  cornice(p, OUTLINE);
  wipplinger(p);
}
