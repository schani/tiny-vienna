import { type Mat, Part } from '../../heroes/iconicKit';
import { leaf, palmette, shape, stroke, vase } from '../../heroes/ringOrnament';
import { curl, type Draw, IRON, type Pt, sprig } from './laneKit';
import { coping } from './lugeckPieces';
import { sitting } from './stephansplatzFigures';

/** Things that only houses in Kurrentgasse and on Schulhof have. They stand on the plane z = 0 of their front, x in metres from its left end. */

// ---------------------------------------------------------------- hoods of the baroque houses
type Hood = 'peak' | 'round' | 'gable';
/** the line of a hood, in halves of its width */
const LINES: Record<Hood, Pt[]> = {
  peak: [[-1, 0], [-0.8, 0], [-0.62, 0.05], [-0.42, 0.19], [-0.2, 0.25], [0, 0.42], [0.2, 0.25], [0.42, 0.19], [0.62, 0.05], [0.8, 0], [1, 0]],
  round: [[-1, 0], [-0.76, 0], [-0.6, 0.05], [-0.44, 0.19], [-0.24, 0.29], [0, 0.33], [0.24, 0.29], [0.44, 0.19], [0.6, 0.05], [0.76, 0], [1, 0]],
  gable: [[-1, 0], [-0.72, 0], [-0.66, 0.1], [0, 0.42], [0.66, 0.1], [0.72, 0], [1, 0]],
};
/** hoods that swing up over a carved field, on two scrolled brackets: [middle, foot of the ledge, half width, line]; `low`: how far the field goes down */
export const swingHoods = (list: Array<[number, number, number, Hood]>, m: Mat, field: Mat, low = 0.42, cap: Mat = 'metal#7d8079'): Draw => (p) => {
  for (const [x, y, half, kind] of list) {
    const q = new Part(), pts = LINES[kind].map(([u, v]): Pt => [u * half, v * half * 1.05]);
    shape(q, field, [[-half * 0.8, -low], [half * 0.8, -low], ...[...pts].reverse().filter(([u]) => Math.abs(u) <= half * 0.81).map(([u, v]): Pt => [u, v + 0.02])], 0.055);
    coping(q, m, pts, 0.08, 0, 0.17); coping(q, m, pts.map(([u, v]): Pt => [u * 1.05, v]), 0.09, 0, 0.3, 0.07); coping(q, cap, pts.map(([u, v]): Pt => [u * 1.07, v]), 0.02, 0, 0.33, 0.16);
    for (const s of [-1, 1]) { q.box(m, s * half * 0.88 - 0.07, s * half * 0.88 + 0.07, -low * 0.95, 0, 0, 0.13); curl(q, m, s * half * 0.88, -0.1, 0.09, s, 0.1, 0.22); curl(q, m, s * half * 0.88, -low * 0.9, 0.06, s, 0.08, 0.16); }
    q.detail(0.08, () => {
      if (kind === 'gable') { palmette(q, m, 0, -0.05, 0.06, 0.42, half * 0.36, 0.07, 5); q.ball(m, [0, -0.12, 0.1], [0.13, 0.16, 0.08], 6); leaf(q, m, [0, -0.22], [0, -low - 0.12], 0.16, 0.09, 0.06); }
      else palmette(q, m, 0, -low * 0.62, 0.06, half * 0.7, low * 0.62 + half * 0.2, 0.08, 7);
      for (const s of [-1, 1]) { curl(q, m, s * half * 0.42, -0.02, 0.09, -s, 0.05, 0.13); curl(q, m, s * half * 0.56, -low * 0.62, 0.075, s, 0.05, 0.12); stroke(q, m, [[s * half * 0.2, -low * 0.8], [s * half * 0.42, -low * 0.5], [s * half * 0.62, -low * 0.35], [s * half * 0.72, -low * 0.72]], 0.045, 0.085); sprig(q, m, s * half * 0.34, -low * 0.72, s > 0 ? 0.6 : Math.PI - 0.6, 0.17, 0.1, 0.06); }
    });
    p.add(q, x, y, 0);
  }
};
/** aprons on two hanging brackets with tassels, as under the upper windows of the house on Schulhof: [middle, sill, half width, depth] */
export const hungAprons = (list: Array<[number, number, number, number]>, m: Mat): Draw => (p) => {
  for (const [x, y, half, h] of list) { p.box(m, x - half + 0.12, x + half - 0.12, y - h * 0.62, y - 0.05, 0, 0.03); for (const s of [-1, 1]) { const u = x + s * (half - 0.08); p.box(m, u - 0.08, u + 0.08, y - h * 0.62, y, 0, 0.12); curl(p, m, u, y - 0.12, 0.075, s, 0.05, 0.17); for (const [a, l] of [[-0.05, 0.75], [0, 1], [0.05, 0.75]]) leaf(p, m, [u + a, y - h * 0.6], [u + a, y - h * (0.62 + 0.38 * l)], 0.055, 0.05, 0.05); } }
};

// ---------------------------------------------------------------- 12: the gate with the griffins
/** the beast sits upright with its wings spread, its paws on the heads of two children */
const griffin = (m: Mat, s: 1 | -1): Part => {
  const q = new Part(); q.box(m, -0.52, 0.52, 0, 0.12, -0.26, 0.26, true);
  sitting(q, 'child', m, 0.33, 0.12, 0.12, 0.8, -0.25 * s); sitting(q, 'childTurned', m, -0.33, 0.12, 0.12, 0.76, 0.25 * s);
  q.curve(() => { q.ball(m, [0, 0.62, -0.04], [0.15, 0.26, 0.13], 8); q.ball(m, [0, 0.98, 0], [0.21, 0.2, 0.17], 8); q.ball(m, [0, 1.3, 0.04], [0.135, 0.15, 0.13], 8); q.ball(m, [0, 1.25, 0.17], [0.075, 0.07, 0.08], 6); });
  q.detail(0.08, () => { for (let i = 0; i < 9; i++) { const u = -0.2 + i * 0.05; leaf(q, m, [u, 1.12], [u * 1.15, 0.8 - (i % 2) * 0.07], 0.09, 0.15, 0.05); } });
  for (const e of [-1, 1]) {
    q.limb(m, [e * 0.16, 0.98, 0.04], [e * 0.38, 0.92, 0.16], 0.055, 0.04, 5); q.limb(m, [e * 0.1, 0.5, 0.04], [e * 0.16, 0.18, 0.14], 0.075, 0.05, 5); q.ball(m, [e * 0.09, 1.41, 0.02], [0.035, 0.05, 0.02], 5);
    q.limb(m, [e * 0.12, 1.06, -0.1], [e * 0.36, 1.36, -0.16], 0.07, 0.06, 5); for (let i = 0; i < 6; i++) { const t = i / 5; q.limb(m, [e * (0.2 + t * 0.14), 1.16 + t * 0.2, -0.14], [e * (0.42 + t * 0.44), 0.9 + t * 0.44, -0.17], 0.07, 0.03, 4); }
  }
  return q;
};
/** stone gate before the middle bay: two square columns on tall feet, an arch with its keystone, the ledge the griffins sit on; half the width between the columns, height of the ledge */
export const griffinGate = (half: number, y: number, m: Mat): Draw => (p, { x0: x }) => {
  for (const s of [-1, 1] as const) {
    const c = x + s * (half + 0.42), b = (w: number, y0: number, y1: number, d: number): void => p.box(m, c - w, c + w, y0, y1, 0, d, true);
    b(0.42, 0, 0.55, 0.5); b(0.38, 0.55, 0.64, 0.47); b(0.34, 0.64, 0.72, 0.43); b(0.3, 0.72, y - 1.05, 0.38); for (const u of [-0.17, 0, 0.17]) p.box(m, c + u - 0.045, c + u + 0.045, 0.95, y - 1.2, 0.38, 0.41);
    for (const [i, h] of [y - 1.05, y - 0.88, y - 0.7].entries()) { b(0.33 + i * 0.03, h, h + 0.06, 0.42 + i * 0.03); b(0.3, h + 0.06, h + 0.18, 0.4); } b(0.44, y - 0.4, y - 0.26, 0.5); b(0.5, y - 0.26, y, 0.6);
    p.add(griffin(m, s), c, y, 0.3);
  }
  const r = half - 0.12; p.arc(m, x, y - 2.1, r - 0.02, r + 0.2, 0, 0.12, 0, Math.PI, 14); for (const s of [-1, 1]) p.box(m, x + s * (r + 0.09) - 0.11, x + s * (r + 0.09) + 0.11, 0, y - 2.1, 0, 0.12);
  p.prism(m, [[x - 0.13, y - 1.12], [x + 0.13, y - 1.12], [x + 0.2, y - 0.42], [x - 0.2, y - 0.42]], 0, 0.24);
  coping(p, m, [[x - half, y - 0.26], [x - half * 0.4, y - 0.26], [x, y - 0.2], [x + half * 0.4, y - 0.26], [x + half, y - 0.26]], 0.13, 0, 0.34); coping(p, m, [[x - half, y - 0.13], [x - half * 0.4, y - 0.13], [x, y - 0.07], [x + half * 0.4, y - 0.13], [x + half, y - 0.13]], 0.1, 0, 0.44);
  p.box('#26334d', x - 0.2, x + 0.2, y - 0.86, y - 0.52, 0.24, 0.27); p.text('#e8e8e4', '12', x, y - 0.75, 0.16, 0.27, 0.004);
};

// ---------------------------------------------------------------- 6: the gate with the shell under a ledge that swings up to a point
export const shellGate = (half: number, y: number, m: Mat, dark: Mat): Draw => (p, { x0: x }) => {
  const w = half + 1.0, pts: Pt[] = [[-w, 0], [-half * 1.05, 0.02], [-half * 0.7, 0.18], [-half * 0.35, 0.5], [0, 1.0], [half * 0.35, 0.5], [half * 0.7, 0.18], [half * 1.05, 0.02], [w, 0]].map(([u, v]): Pt => [x + u, y + v]);
  shape(p, m, [[x - half - 0.35, y - 1.05], [x + half + 0.35, y - 1.05], ...[...pts].reverse().filter(([u]) => Math.abs(u - x) <= half + 0.36)], 0.03);
  coping(p, m, pts, 0.1, 0, 0.3); coping(p, dark, pts, 0.1, 0, 0.46, 0.1); coping(p, 'metal#4d4f4c', pts, 0.025, 0, 0.5, 0.2);
  p.curve(() => { for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI, r = 0.44; p.limb(m, [x, y - 0.1, 0.08], [x + Math.cos(a) * r, y - 0.05 + Math.sin(a) * r * 1.05, 0.2], 0.03, 0.075, 5); } p.ball(m, [x, y - 0.12, 0.14], [0.13, 0.1, 0.1], 7); });
  for (const s of [-1, 1]) {
    curl(p, m, x + s * 0.5, y - 0.16, 0.13, s, 0.04, 0.18); stroke(p, m, [[x + s * 0.2, y - 0.3], [x + s * 0.55, y - 0.38], [x + s * (half * 0.9), y - 0.2]], 0.09, 0.1); sprig(p, m, x + s * 0.72, y - 0.18, s > 0 ? 0.5 : Math.PI - 0.5, 0.34, 0.2, 0.06, 0.06);
    const c = x + s * (half + 0.28); p.box(m, c - 0.2, c + 0.2, 0, y - 1.2, 0, 0.12); p.box(m, c - 0.25, c + 0.25, 0, 0.4, 0, 0.17, true); curl(p, m, c, y - 0.28, 0.22, s, 0.05, 0.34); p.prism(m, [[c - 0.13, y - 1.05], [c + 0.13, y - 1.05], [c + 0.19, y - 0.3], [c - 0.19, y - 0.3]], 0, 0.24); curl(p, m, c, y - 1.05, 0.13, -s, 0.05, 0.24); p.box(m, c - 0.24, c + 0.24, y - 1.32, y - 1.2, 0, 0.2, true);
  }
};
/** dark wooden panes and shutters of the inn on both sides of the gate; [middle, width] */
export const innShutters = (list: number[], lo: number, hi: number, m: Mat): Draw => (p) => { for (const x of list) { p.box(m, x - 0.36, x + 0.36, lo, hi, 0.02, 0.07, true); for (const [a, b] of [[lo + 0.1, (lo + hi) / 2 - 0.05], [(lo + hi) / 2 + 0.05, hi - 0.1]]) p.box(m, x - 0.27, x + 0.27, a, b, 0.07, 0.085, false, 1.25); } };

// ---------------------------------------------------------------- 1, the watch museum: gable over the narrow end
export const museumGable = (long: number, y: number, wall: Mat, m: Mat, sash: Mat, roof: Mat): Draw => (p) => {
  const x = long / 2, h = 3.95, side: Pt[] = [[1.92, 0], [1.92, 0.24], [1.62, 0.34], [1.78, 0.62], [1.66, 0.92], [1.36, 0.94], [1.14, 1.2], [1.05, 1.75], [1.02, 2.75]], z = 0.02;
  const win = { x, w: 0.72, lo: y + 0.45, hi: y + 1.75 }; p.wall(wall, x - 1.0, x + 1.0, y, y + 2.75, [win], z, 0.2); p.casement(win, z - 0.14, sash, 2, 3);
  for (const s of [-1, 1]) { shape(p, m, (s > 0 ? [[x + 0.98, y], ...side.map(([u, v]): Pt => [x + u, y + v]), [x + 0.98, y + 2.75]] : [[x - 0.98, y + 2.75], ...[...side].reverse().map(([u, v]): Pt => [x - u, y + v]), [x - 0.98, y]]) as Pt[], z + 0.02); curl(p, m, x + s * 1.5, y + 0.62, 0.26, s, 0, 0.16); p.box(m, x + s * 0.92 - 0.12, x + s * 0.92 + 0.12, y + 0.24, y + 2.75, 0, 0.1); }
  for (let i = 0; i + 1 < side.length; i++) for (const s of [-1, 1]) { const [[a, b], [c, d]] = [side[i], side[i + 1]], A: [number, number] = [x + s * a, y + b], B: [number, number] = [x + s * c, y + d]; const f = s > 0 ? [A, B] : [B, A]; p.quad(m, [f[0][0], f[0][1], z + 0.02], [f[0][0], f[0][1], -0.9], [f[1][0], f[1][1], -0.9], [f[1][0], f[1][1], z + 0.02]); }
  p.box(m, x - 0.47, x + 0.47, y + 0.36, y + 0.45, 0, 0.14, true); for (const s of [-1, 1]) p.box(m, x + s * 0.44 - 0.07, x + s * 0.44 + 0.07, y + 0.45, y + 1.82, 0, 0.06); p.box(m, x - 0.52, x + 0.52, y + 1.75, y + 1.86, 0, 0.07);
  p.arc(m, x, y + 2.25, 0.2, 0.29, 0.02, 0.07, 0, Math.PI * 2, 14); p.arc('#33393b', x, y + 2.25, 0, 0.21, 0.02, 0.035, 0, Math.PI * 2, 14);
  p.box(wall, x - 1.0, x + 1.0, y, y + 2.75, -0.95, -0.25); p.box(m, x - 1.2, x + 1.2, y + 2.7, y + 2.86, -1.0, 0.18, true); p.box(m, x - 1.34, x + 1.34, y + 2.86, y + 3.02, -1.0, 0.32, true);
  const n = 10, top = (i: number): Pt => { const t = (i / n) * 2 - 1; return [x + t * 1.3, y + 3.02 + (1 - t * t) * (h - 3.1)]; }; shape(p, m, Array.from({ length: n + 1 }, (_, i) => top(n - i)), 0.1); for (let i = 0; i < n; i++) { const [a, b] = [top(i), top(i + 1)]; p.quad(roof, [a[0], a[1] + 0.03, 0.36], [b[0], b[1] + 0.03, 0.36], [b[0], b[1] + 0.03, -1.0], [a[0], a[1] + 0.03, -1.0]); p.quad(roof, [a[0], a[1] - 0.05, 0.36], [b[0], b[1] - 0.05, 0.36], [b[0], b[1] + 0.03, 0.36], [a[0], a[1] + 0.03, 0.36]); }
};
/** MUSEUM in dark letters that lie on their side and read downwards: foot of the letters at x, first letter at y, their height; `turn` -1: tops to the left, read upwards */
export const museumName = (x: number, y: number, h: number, turn = 1): Draw => (p) => {
  const G: Record<string, Pt[][]> = { M: [[[0, 0], [0, 1], [0.4, 0.35], [0.8, 1], [0.8, 0]]], U: [[[0, 1], [0, 0.18], [0.18, 0], [0.5, 0], [0.68, 0.18], [0.68, 1]]], S: [[[0.62, 0.86], [0.45, 1], [0.18, 1], [0.02, 0.8], [0.12, 0.58], [0.5, 0.45], [0.64, 0.25], [0.48, 0], [0.18, 0], [0, 0.15]]], E: [[[0.58, 1], [0, 1], [0, 0], [0.58, 0]], [[0, 0.52], [0.5, 0.52]]] };
  let u = 0; for (const c of 'MUSEUM') { for (const l of G[c]) stroke(p, '#3a3d40', l.map(([a, b]): Pt => [x + turn * b * h, y - (turn > 0 ? u + a : 5.9 - u - a) * h]), h * 0.17, 0.06, 2); u += c === 'M' ? 1.12 : 0.96; }
};

// ---------------------------------------------------------------- Schulhof 4
/** balcony of pierced stone on fluted pillars beside the gate: middle, half width, floor */
export const piercedBalcony = (half: number, y: number, m: Mat): Draw => (p, { x0: x }) => {
  const d = 0.95, c = 0.36; for (const s of [-1, 1]) { const u = x + s * (half - 0.4); p.box(m, u - 0.42, u + 0.42, 0, 0.7, 0, 0.75, true); p.box(m, u - 0.34, u + 0.34, 0.7, y - 0.95, 0, 0.62); for (const v of [-0.2, 0, 0.2]) p.box(m, u + v - 0.06, u + v + 0.06, 1.0, y - 1.1, 0.62, 0.66); for (const [i, h] of [y - 0.95, y - 0.78].entries()) p.box(m, u - 0.38 - i * 0.05, u + 0.38 + i * 0.05, h, h + 0.12, 0, 0.7 + i * 0.05, true); p.box(m, u - 0.36, u + 0.36, y - 0.66, y - 0.3, 0, 0.7); p.detail(0.1, () => { for (const v of [-0.18, 0, 0.18]) p.box(m, u + v - 0.05, u + v + 0.05, y - 0.6, y - 0.36, 0.7, 0.74); }); vase(p, m, u, y + c + 0.75, d - 0.16, 0.72); }
  p.box(m, x - half, x + half, y - 0.3, y - 0.12, 0, d - 0.08, true); p.box(m, x - half - 0.08, x + half + 0.08, y - 0.12, y + 0.04, 0, d, true); p.box(m, x - half, x + half, y + 0.92, y + 1.05, d - 0.3, d, true); p.box(m, x - half, x + half, y + 0.04, y + 0.16, d - 0.24, d - 0.04, true);
  for (const s of [-1, 1]) { p.box(m, x + s * half - (s > 0 ? 0.26 : 0), x + s * half + (s > 0 ? 0 : 0.26), y + 0.04, y + 0.92, d - 0.27, d - 0.02, true); for (let i = 0; i < 3; i++) p.box(m, x + s * (half - 0.12) - 0.05, x + s * (half - 0.12) + 0.05, y + 0.16, y + 0.92, 0.08 + i * 0.22, 0.18 + i * 0.22); p.box(m, x + s * (half - 0.12) - 0.1, x + s * (half - 0.12) + 0.1, y + 0.92, y + 1.05, 0, d - 0.3, true); }
  const n = 7, w = (half * 2 - 0.56) / n; for (let i = 0; i < n; i++) { const u = x - half + 0.28 + (i + 0.5) * w; p.box(m, u - w / 2 - 0.035, u - w / 2 + 0.035, y + 0.16, y + 0.92, d - 0.2, d - 0.08); const q = new Part(); for (const s of [-1, 1]) { curl(q, m, s * w * 0.22, 0.52, 0.12, s, -0.06, 0.04); curl(q, m, s * w * 0.22, 0.2, 0.11, -s, -0.06, 0.04); stroke(q, m, [[s * w * 0.4, 0.02], [s * w * 0.08, 0.36], [s * w * 0.4, 0.72]], 0.08, 0.02); } q.ball(m, [0, 0.37, -0.01], [0.09, 0.1, 0.05], 6); p.add(q, u, y + 0.18, d - 0.13); }
};
/** black gutter pipe with clips from y0 to y1 */
export const pipe = (y0: number, y1: number, m: Mat = 'metal#3a3c3c'): Draw => (p, { x0: x }) => { p.limb(m, [x, y0, 0.12], [x, y1, 0.12], 0.055, 0.055, 7); for (let y = y0 + 1; y < y1; y += 2.6) p.box(IRON, x - 0.075, x + 0.075, y, y + 0.05, 0, 0.19); };

// ---------------------------------------------------------------- 2, Zur goldenen Schlange: the gate towards Kurrentgasse
/** arched door with a grille, over it an arched window, both between long scrolls that carry two ends of a gable with a child on each; floor of the window */
export const childrenGate = (half: number, y: number, m: Mat): Draw => (p, { x0: x }) => {
  const w = half + 0.42, top = y + 3.0; for (const s of [-1, 1]) {
    p.box(m, x + s * w - 0.2, x + s * w + 0.2, 0, top - 0.3, 0, 0.1); p.box(m, x + s * w - 0.27, x + s * w + 0.27, 0, 0.45, 0, 0.17, true);
    for (const [v, r, z] of [[top - 0.55, 0.24, 0.42], [top - 1.75, 0.17, 0.3]]) { curl(p, m, x + s * (w + 0.02), v, r, s, 0.06, z); p.prism(m, [[x + s * w - 0.11, v - 0.75], [x + s * w + 0.11, v - 0.75], [x + s * w + 0.17, v], [x + s * w - 0.17, v]], 0.05, z * 0.7); leaf(p, m, [x + s * w, v - 0.2], [x + s * w, v - 0.95], 0.2, z * 0.7, 0.07); }
    const pts: Pt[] = [[w + 0.42, 0], [w - 0.2, 0], [w * 0.62, 0.34], [w * 0.45, 0.62]].map(([u, v]): Pt => [x + s * u, top + v]), l = s > 0 ? [...pts].reverse() : pts; coping(p, m, l, 0.1, 0, 0.42); coping(p, m, l, 0.1, 0, 0.55, 0.1);
    sitting(p, s < 0 ? 'child' : 'childTurned', m, x + s * (w - 0.12), top + 0.22, 0.3, 1.05, s * 0.3);
  }
  p.box(m, x - half - 0.2, x + half + 0.2, y - 0.3, y - 0.12, 0, 0.16, true); p.box(m, x - half - 0.24, x + half + 0.24, y - 0.12, y, 0, 0.24, true); palmette(p, m, x, y - 0.95, 0.04, 0.8, 0.6, 0.09, 7); for (const s of [-1, 1]) curl(p, m, x + s * 0.42, y - 0.62, 0.12, s, 0.02, 0.12);
  p.detail(0.05, () => { for (let i = 0; i < 5; i++) { const u = x + (i - 2) * half * 0.36; p.limb(IRON, [u, y + 0.08, 0.06], [u, y + 1.75, 0.06], 0.011, 0.011, 4); for (const v of [0.45, 0.95, 1.45]) curl(p, IRON, u + 0.05, y + v, 0.06, i % 2 ? 1 : -1, 0.05, 0.08); } for (const v of [0.08, 0.7, 1.2, 1.75]) p.box(IRON, x - half * 0.8, x + half * 0.8, y + v, y + v + 0.025, 0.05, 0.07); });
};
