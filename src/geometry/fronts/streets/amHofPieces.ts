import { type Mat, Part } from '../../heroes/iconicKit';
import { festoon, leaf, mask, palmette, stroke } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { type Bay, bayPath, curl, type Draw, IRON, type Pt, sprig } from './laneKit';
import { coping } from './lugeckPieces';

/** Things that only the houses on Am Hof have. They stand on the plane z = 0 of their front, x in metres from its left end. */

/** draws of another place on the same front, moved by dx */
export const moved = (dx: number, d: Draw, y = 0): Draw => (p, at) => { const q = new Part(); d(q, { ...at, x0: 0, y: 0 }); p.add(q, dx, y, 0); };

// ---------------------------------------------------------------- 7, the fire brigade: the low front with its five gates
/** round window of two leaves in a wooden gate, ring and cross of iron */
const roundWindow = (p: Part, m: Mat, x: number, y: number, rx: number, ry: number, z: number): void => {
  const n = 18, at = (k: number, f: number): Pt => { const a = (k / n) * Math.PI * 2; return [x + Math.cos(a) * rx * f, y + Math.sin(a) * ry * f]; };
  for (let k = 0; k < n; k++) {
    const [a, b, c, d] = [at(k, 0.86), at(k + 1, 0.86), at(k + 1, 1.12), at(k, 1.12)];
    p.tri('#3a4a54', [x, y, z + 0.015], [a[0], a[1], z + 0.015], [b[0], b[1], z + 0.015]);
    p.quad(m, [a[0], a[1], z + 0.05], [d[0], d[1], z + 0.05], [c[0], c[1], z + 0.05], [b[0], b[1], z + 0.05]); p.quad(m, [d[0], d[1], z], [c[0], c[1], z], [c[0], c[1], z + 0.05], [d[0], d[1], z + 0.05]);
  }
  p.box(m, x - 0.07, x + 0.07, y - ry, y + ry, z, z + 0.05); p.box(m, x - rx, x + rx, y - 0.03, y + 0.03, z, z + 0.04); p.box(m, x - rx, x + rx, y + ry * 0.42, y + ry * 0.42 + 0.03, z, z + 0.03);
};
export const fireGates = (xs: number[], w: number, hi: number, z: number, m: Mat, words = true): Draw => (p) => {
  for (const x of xs) {
    roundWindow(p, m, x, hi * 0.655, w * 0.25, w * 0.25, z + 0.03);
    // narrow leaves on both sides, the joints of the boards, iron bands
    for (const s of [-1, 1]) { p.box(m, x + s * w * 0.36 - 0.03, x + s * w * 0.36 + 0.03, 0.05, hi - 0.05, z, z + 0.06, true); p.detail(0.04, () => { for (const y of [0.5, hi - 0.45]) p.box(IRON, x + s * w * 0.36, x + s * w * 0.48, y, y + 0.05, z + 0.03, z + 0.06, true); p.box(IRON, x + s * 0.12 - 0.02, x + s * 0.12 + 0.02, 1.05, 1.3, z + 0.04, z + 0.1); }); }
    if (words) for (const [s, t] of [[-1, 'FEUERWEHR'], [1, 'AUSFAHRT']] as Array<[number, string]>) { const u = x + s * 0.42; p.box('#dcdcd8', u - 0.4, u + 0.4, 0.14, 0.27, z + 0.03, z + 0.055); p.text('#33322f', t, u, 0.17, 0.075, z + 0.058, 0.004); }
  }
};
/** ledge over the gates that swells out to a small balcony on a scrolled bracket, white balusters on it: length, how far the ledge comes round the ends */
export const swellingBalcony = (long: number, y0: number, y1: number, m: Mat, white: Mat): Draw => (p) => {
  const c = long / 2, wide = 3.5, d = 0.8, bow = (x: number): number => { const t = Math.abs(x - c) / wide; return t >= 1 ? 0 : d * (0.5 + 0.5 * Math.cos(t * Math.PI)); };
  const n = 14, path: Pt[] = [[-0.02, 0], ...Array.from({ length: n + 1 }, (_, i): Pt => { const x = c - wide + (i / n) * wide * 2; return [x, bow(x)]; }), [long + 0.02, 0]];
  p.run(path, [[0, y0], [0.07, y0 + 0.05], [0.07, y0 + 0.2], [0.16, y0 + 0.32], [0.34, y0 + 0.42], [0.34, y0 + 0.56], [0.4, y0 + 0.6], [0.4, y1 - 0.03], [0.02, y1 + 0.02]], m);
  // underside and floor of the bulge
  for (let i = 1; i <= n; i++) { const [[a, u], [b, v]] = [path[i], path[i + 1]]; p.quad(m, [a, y0, 0], [b, y0, 0], [b, y0, v], [a, y0, u], 0.7); p.quad(m, [a, y1 + 0.015, u + 0.03], [b, y1 + 0.015, v + 0.03], [b, y1 + 0.015, -0.25], [a, y1 + 0.015, -0.25]); }
  // bracket: a scroll under the middle
  p.curve(() => { const s = Array.from({ length: 9 }, (_, i): Pt => { const t = i / 8; return [0.72 * (1 - t) ** 1.7 + 0.03, y0 - t * 0.95]; }); for (let i = 0; i < 8; i++) { const [[a, u], [b, v]] = [s[i], s[i + 1]]; p.quad(m, [c - 0.2, v, b], [c + 0.2, v, b], [c + 0.2, u, a], [c - 0.2, u, a]); for (const g of [-1, 1]) p.quad(m, [c + g * 0.2, v, 0], [c + g * 0.2, v, b], [c + g * 0.2, u, a], [c + g * 0.2, u, 0]), p.quad(m, [c + g * 0.2, u, 0], [c + g * 0.2, u, a], [c + g * 0.2, v, b], [c + g * 0.2, v, 0]); } p.limb(m, [c - 0.24, y0 - 0.16, 0.62], [c + 0.24, y0 - 0.16, 0.62], 0.13, 0.13, 8); p.limb(m, [c - 0.22, y0 - 0.86, 0.12], [c + 0.22, y0 - 0.86, 0.12], 0.1, 0.1, 8); });
  // the balusters stand on the line of the ledge, square posts between
  const line = path.map(([x, z]): Pt => [Math.min(long - 0.02, Math.max(0.02, x)), z + 0.12]), h = 0.98;
  for (const [a, b] of [[0, 0.16], [0.82, 1]]) p.run(line, [[-0.13, y1 + h * b], [-0.13, y1 + h * a], [0.1, y1 + h * a], [0.1, y1 + h * b], [-0.13, y1 + h * b]], white);
  const post = 10, at = (x: number): number => bow(x) + 0.105;
  for (let k = 0; k <= post; k++) { const x = 0.17 + ((long - 0.34) * k) / post; p.box(white, x - 0.15, x + 0.15, y1, y1 + h + 0.03, at(x) - 0.14, at(x) + 0.14, true); }
  const each = (long - 0.34) / post, m0 = 7; for (let k = 0; k < post; k++) for (let i = 0; i < m0; i++) { const x = 0.17 + k * each + 0.15 + ((i + 0.5) * (each - 0.3)) / m0; p.baluster(white, x, at(x), y1 + h * 0.16, y1 + h * 0.82, 0.075); }
};
export const sideBalcony = (long: number, y0: number, y1: number, m: Mat, white: Mat, corner: 0 | 1): Draw => (p) => {
  const [a, b] = corner ? [0, long + 0.38] : [-0.38, long]; p.run([[a, 0], [b, 0]], [[0, y0], [0.07, y0 + 0.05], [0.07, y0 + 0.2], [0.16, y0 + 0.32], [0.34, y0 + 0.42], [0.34, y0 + 0.56], [0.4, y0 + 0.6], [0.4, y1 - 0.03], [0.02, y1 + 0.02]], m);
  p.balustrade(white, corner ? 0 : -0.1, corner ? long + 0.1 : long, y1, 0.98, 0.1, 0.27, 0.22);
};
/** pilasters over two storeys: scrolled capital, over it a fluted bracket up to the cornice */
export const giantOrder = (xs: number[], [y0, y1, y2, y3]: [number, number, number, number], w: number, d: number, wall: Mat, m: Mat): Draw => (p) => { for (const x of xs) stamp(p, `ah giant ${m}${wall}${y0}${w}`, x, 0, 0, (q) => {
  const r = w / 2, z = d;
  q.box(wall, -r - 0.12, r + 0.12, y0, y0 + 0.95, 0, z + 0.05, true); q.box(wall, -r - 0.18, r + 0.18, y0 + 0.95, y0 + 1.07, 0, z + 0.12, true); q.box(wall, -r - 0.06, r + 0.06, y0 + 1.07, y0 + 1.22, 0, z + 0.05, true); q.box(wall, -r, r, y0 + 1.2, y1, 0, z);
  // capital: two scrolls that hang, a garland and a shell between them
  q.box(wall, -r, r, y1, y2, 0, z); q.box(m, -r - 0.1, r + 0.1, y2 - 0.14, y2, 0, z + 0.16, true); q.box(m, -r * 0.9, r * 0.9, y1 + 0.12, y2 - 0.14, z, z + 0.05);
  for (const s of [-1, 1]) { curl(q, m, s * r * 0.86, y2 - 0.36, 0.2, s, z, z + 0.17); q.detail(0.06, () => { for (let k = 0; k < 4; k++) q.ball(m, [s * r * 0.92, y2 - 0.62 - k * 0.1, z + 0.05], [0.075 - k * 0.008, 0.06, 0.06], 5); }); }
  q.detail(0.07, () => { palmette(q, m, 0, y2 - 0.46, z + 0.05, 0.4, 0.32, 0.08, 5); festoon(q, m, -r * 0.7, r * 0.7, y2 - 0.5, z + 0.07, 0.24, 0.05); });
  // entablature and bracket
  q.box(wall, -r - 0.06, r + 0.06, y2, y2 + 0.62, 0, z + 0.06); q.box(wall, -r - 0.14, r + 0.14, y2 + 0.62, y2 + 0.8, 0, z + 0.16, true);
  const b0 = y2 + 0.8, h = y3 - b0, out = (t: number): number => z + 0.1 + 0.34 * Math.pow(t, 2.2);
  q.box(wall, -r * 0.86, r * 0.86, b0, y3, 0, z + 0.04);
  const n = 6; for (let i = 0; i < n; i++) { const [s, t] = [0.16 + (0.84 * i) / n, 0.16 + (0.84 * (i + 1)) / n], k = r * 0.62; q.quad(wall, [-k, b0 + h * s, out(s)], [k, b0 + h * s, out(s)], [k, b0 + h * t, out(t)], [-k, b0 + h * t, out(t)]); for (const g of [-1, 1]) { const f: Array<[number, number, number]> = [[g * k, b0 + h * s, z], [g * k, b0 + h * s, out(s)], [g * k, b0 + h * t, out(t)], [g * k, b0 + h * t, z]]; if (g > 0) q.quad(wall, f[1], f[0], f[3], f[2]); else q.quad(wall, f[0], f[1], f[2], f[3]); } }
  q.detail(0.05, () => { for (const u of [-0.36, -0.12, 0.12, 0.36]) q.limb(wall, [u * r, b0 + h * 0.3, out(0.3) + 0.01], [u * r, b0 + h * 0.66, out(0.66) + 0.01], 0.03, 0.03, 4); q.ball(wall, [0, b0 + h * 0.8, out(0.8)], [0.14, 0.2, 0.07], 7); for (const u of [-0.5, -0.17, 0.17, 0.5]) leaf(q, wall, [u * r, b0 + h * 0.2], [u * r * 1.2, b0 - 0.02], 0.16, z + 0.09, 0.07, 0, true); });
  q.box(wall, -r * 0.9, r * 0.9, y3 - 0.12, y3, 0, out(1) + 0.08, true);
}); };
/** carved hoods over the windows of the middle part, a head with scrolls under them: [middle, foot of the ledge, half width, gable or curve] */
export const headHoods = (list: Array<[number, number, number, boolean]>, m: Mat, low: number): Draw => (p) => { for (const [x, y, half, gable] of list) stamp(p, `ah head ${m}${half}${gable}${low}`, x, y, 0, (q) => {
  const pts: Pt[] = gable ? [[-half, 0], [-half * 0.78, 0], [-half * 0.7, 0.08], [0, 0.4], [half * 0.7, 0.08], [half * 0.78, 0], [half, 0]] : Array.from({ length: 13 }, (_, i): Pt => { const t = i / 6 - 1, a = Math.abs(t); return [t * half, a > 0.8 ? 0 : 0.3 * Math.pow(Math.cos((a / 0.8) * Math.PI * 0.5), 0.8)]; });
  q.prism(m, [[-half * 0.84, -low], [half * 0.84, -low], ...[...pts].reverse().filter(([u]) => Math.abs(u) < half * 0.8).map(([u, v]): Pt => [u, v])], 0, 0.06);
  coping(q, m, pts, 0.08, 0, 0.2); coping(q, m, pts.map(([u, v]): Pt => [u * 1.05, v]), 0.1, 0, 0.32, 0.07); coping(q, 'metal#77766f', pts.map(([u, v]): Pt => [u * 1.06, v]), 0.02, 0, 0.34, 0.17);
  mask(q, m, 0, -low * 0.34, 0.07, 0.44);
  for (const s of [-1, 1]) { q.box(m, s * half * 0.86 - 0.08, s * half * 0.86 + 0.08, -low * 0.72, 0, 0, 0.15); curl(q, m, s * half * 0.86, -low * 0.76, 0.09, s, 0.03, 0.17); q.detail(0.06, () => { curl(q, m, s * half * 0.42, -low * 0.2, 0.13, -s, 0.04, 0.14); stroke(q, m, [[s * 0.2, -low * 0.82], [s * half * 0.42, -low * 0.72], [s * half * 0.6, -low * 0.4], [s * half * 0.72, -low * 0.72]], 0.06, 0.1, 3); sprig(q, m, s * half * 0.34, -low * 0.4, s > 0 ? -0.5 : Math.PI + 0.5, 0.24, 0.11, 0.06, 0.05); }); }
  q.detail(0.06, () => { for (let k = 0; k < 3; k++) q.ball(m, [0, -low * 0.34 - 0.3 - k * 0.09, 0.09], [0.07 - k * 0.014, 0.06, 0.05], 5); });
}); };
/** bust in a niche over a small inscribed stone */
export const bustTablet = (m: Mat): Draw => (p, { x0: x, y }) => { p.box(m, x - 0.42, x + 0.42, y, y + 0.62, 0, 0.08); p.box(m, x - 0.42, x + 0.42, y + 0.66, y + 1.6, 0, 0.1); p.arc('#8f8d86', x, y + 1.12, 0, 0.33, 0.1, 0.105, 0, Math.PI * 2, 14); p.arc(m, x, y + 1.12, 0.33, 0.4, 0.1, 0.17, 0, Math.PI * 2, 14); p.ball(m, [x, y + 0.92, 0.12], [0.22, 0.14, 0.09], 8); mask(p, m, x, y + 1.16, 0.12, 0.34); p.box(m, x - 0.5, x + 0.5, y + 1.6, y + 1.7, 0, 0.2, true); p.detail(0.02, () => { for (let k = 0; k < 6; k++) p.box('#6d6b66', x - 0.32, x + 0.32 - (k % 3) * 0.06, y + 0.1 + k * 0.075, y + 0.125 + k * 0.075, 0.08, 0.083); }); };

/** wedges between the frame of a window and the ledge over it: [middle, foot, head] */
export const keys = (list: Array<[number, number, number]>, m: Mat): Draw => (p) => { for (const [x, a, b] of list) { p.prism(m, [[x - 0.13, a], [x + 0.13, a], [x + 0.22, b], [x - 0.22, b]], 0, 0.17); for (const s of [-1, 1]) p.box(m, x + s * 0.72 - 0.13, x + s * 0.72 + 0.13, a + 0.05, b, 0, 0.12); } };

// ---------------------------------------------------------------- 8
/** white band with fluted blocks and garlands between them */
export const whiteFrieze = (long: number, y: number, h: number, wall: Mat, m: Mat): Draw => (p) => {
  p.box(m, 0, long, y + h, y + h + 0.12, 0, 0.12, true); p.box(m, 0, long, y + h + 0.12, y + h + 0.34, 0, 0.22, true); p.box(m, 0, long, y + h + 0.34, y + h + 0.42, 0, 0.3, true); p.box(wall, 0, long, y - 0.02, y + h, 0, 0.02);
  const n = 10, step = (long - 0.3) / n; for (let k = 0; k <= n; k++) { const x = 0.15 + k * step; for (const u of [-0.09, 0, 0.09]) p.box(m, x + u - 0.032, x + u + 0.032, y + 0.02, y + h, 0, 0.07); p.box(m, x - 0.15, x + 0.15, y - 0.05, y + 0.02, 0, 0.09); if (k < n) { const c = x + step / 2; p.detail(0.05, () => { festoon(p, m, x + 0.17, x + step - 0.17, y + h - 0.08, 0.05, 0.2, 0.055); for (const s of [-1, 1]) leaf(p, m, [c + s * 0.03, y + h * 0.42], [c + s * 0.17, y + 0.02], 0.08, 0.03, 0.04); }); } }
};
/** dormer with a plastered front and a gable, a green finial on the ridge */
export const gableDormer = (y: number, front: number, deep: number, wall: Mat, trim: Mat, sash: Mat, roof: Mat): Draw => (p, { x0: x }) => {
  const q = new Part(), k = 0.78, h = 1.55, e = 0.85; q.box(wall, -k, k, 0, h, -deep, 0); q.prism(wall, [[-k, h], [k, h], [0, h + e]], -0.12, 0); q.box(trim, -0.5, 0.5, 0.3, 1.45, 0, 0.05); q.pane({ x: 0, w: 0.8, lo: 0.4, hi: 1.36 }, 0.055, sash, 2, 2, 0.07);
  for (const s of [-1, 1]) { const g = 0.2, o = [s * (k + g), h - (e * g) / k, 0]; q.quad(roof, ...(s > 0 ? [[o[0], o[1], 0.22], [o[0], o[1], -deep], [0, h + e + 0.06, -deep], [0, h + e + 0.06, 0.22]] : [[o[0], o[1], -deep], [o[0], o[1], 0.22], [0, h + e + 0.06, 0.22], [0, h + e + 0.06, -deep]]) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]]); q.limb('#4a4540', [o[0], o[1], 0.18], [0, h + e + 0.02, 0.18], 0.06, 0.06, 4); }
  q.curve(() => q.lathe('metal#5d8a74', [[0.12, h + e], [0.05, h + e + 0.25], [0.13, h + e + 0.4], [0.05, h + e + 0.55], [0.08, h + e + 0.72], [0.015, h + e + 0.85], [0.012, h + e + 1.3], [0, h + e + 1.32]], 0, 0.05, 7)); p.add(q, x, y, -front);
};
/** heavy stone frame of the glass door between two pots with small trees; number over it */
export const kattusDoor = (half: number, hi: number, m: Mat): Draw => (p, { x0: x }) => {
  for (const s of [-1, 1]) { p.box(m, x + s * (half + 0.27) - 0.27, x + s * (half + 0.27) + 0.27, 0, hi, 0, 0.16); p.lathe('#8f8b82', [[0.17, 0], [0.22, 0.25], [0.27, 0.5], [0.22, 0.52], [0, 0.46]], x + s * (half + 0.75), 0.5, 9); p.curve(() => p.lathe('#4c5b38', [[0.05, 0.46], [0.2, 0.62], [0.17, 0.95], [0.09, 1.3], [0, 1.6]], x + s * (half + 0.75), 0.5, 7)); }
  p.box(m, x - half - 0.54, x + half + 0.54, hi, hi + 0.62, 0, 0.16); p.box(m, x - half - 0.66, x + half + 0.66, hi + 0.62, hi + 0.76, 0, 0.3, true);
  p.box('#3f5f94', x - 0.13, x + 0.13, hi + 0.2, hi + 0.42, 0.16, 0.18); p.text('#e8e8e4', '8', x, hi + 0.24, 0.14, 0.182, 0.004); p.box('#b9b9b4', x + half + 0.2, x + half + 0.36, 1.2, 1.62, 0.16, 0.19);
  // the door itself: metal frame, a sheet between two panes
  const z = -0.16, f: Mat = 'metal#b3b5b4'; for (const u of [-half, half - 0.08]) p.box(f, x + u, x + u + 0.08, 0, hi, z, z + 0.08); for (const [a, b] of [[0, 0.12], [1.0, 1.32], [hi - 0.62, hi - 0.54], [hi - 0.08, hi]]) p.box(f, x - half, x + half, a, b, z, z + 0.07); p.pane({ x, w: half * 2 - 0.16, lo: 0.12, hi: hi - 0.08 }, z, f, 1, 1); p.box(f, x - half + 0.16, x - half + 0.2, 0.8, 1.7, z + 0.08, z + 0.14);
};

// ---------------------------------------------------------------- 12, Urbanihaus
/** flat strips in two halves: smooth below, above a capital of scrolls round a shell with flowers that hang far down, and a head under the cornice */
export const droopStrips = (xs: number[], [y0, y1, y2, y3]: [number, number, number, number], w: number, m: Mat): Draw => (p) => { for (const x of xs) stamp(p, `ah droop ${m}${y0}${w}`, x, 0, 0, (q) => {
  const r = w / 2; q.box(m, -r - 0.07, r + 0.07, y0, y1, 0, 0.05); q.box(m, -r, r, y0 + 0.2, y1 - 0.1, 0.05, 0.1); q.box(m, -r - 0.14, r + 0.14, y1, y1 + 0.14, 0, 0.2, true); q.box(m, -r - 0.06, r + 0.06, y1 + 0.14, y1 + 0.62, 0, 0.13, true); q.box(m, -r - 0.07, r + 0.07, y1 + 0.62, y2, 0, 0.05); q.box(m, -r, r, y1 + 0.7, y2, 0.05, 0.1);
  for (const s of [-1, 1]) { curl(q, m, s * r * 0.8, y2 - 0.12, 0.2, s, 0.08, 0.28); curl(q, m, s * r * 0.55, y2 - 0.52, 0.11, -s, 0.08, 0.2); q.detail(0.06, () => stroke(q, m, [[s * r * 0.8, y2 - 0.3], [s * r * 0.45, y2 - 0.62], [s * r * 0.5, y2 - 0.86], [0, y2 - 0.98]], 0.07, 0.16, 3)); }
  q.box(m, -r * 0.95, r * 0.95, y2 + 0.06, y2 + 0.16, 0, 0.22, true); q.detail(0.06, () => { palmette(q, m, 0, y2 - 0.6, 0.1, 0.56, 0.6, 0.12, 5); for (let k = 0; k < 11; k++) q.ball(m, [Math.sin(k * 2.1) * 0.035, y2 - 1.08 - k * 0.12, 0.1], [0.1 - k * 0.006, 0.07, 0.06], 5); });
  // head on a tapering block between scrolls
  q.prism(m, [[-0.13, y2 + 0.3], [0.13, y2 + 0.3], [r * 0.8, y3], [-r * 0.8, y3]], 0, 0.2); mask(q, m, 0, y3 - 0.36, 0.2, 0.36); for (const s of [-1, 1]) curl(q, m, s * r * 0.86, y3 - 0.18, 0.13, s, 0.04, 0.3);
}); };
/** shell work under a window: two scrolls at the edges, a flower or a shell between, drops of bellflowers: [middle, sill, half width, height, dense] */
export const rocaille = (list: Array<[number, number, number, number, boolean]>, m: Mat): Draw => (p) => { for (const [x, y, half, h, dense] of list) stamp(p, `ah roc ${m}${half}${h}${dense}`, x, y, 0, (q) => {
  q.box(m, -half, half, -0.03, 0.02, 0, 0.035);
  for (const s of [-1, 1]) {
    curl(q, m, s * (half - 0.1), -0.12, 0.09, s, 0, 0.07); stroke(q, m, [[s * (half - 0.08), -0.2], [s * half * 0.8, -h * 0.42], [s * half * 0.92, -h * 0.7], [s * half * 0.68, -h * 0.95]], 0.05, 0.05, 3); stroke(q, m, [[s * half * 0.86, -0.05], [s * half * 0.5, -h * 0.16], [s * half * 0.28, -h * 0.06], [0, -h * 0.2]], 0.045, 0.045, 3);
    q.detail(0.05, () => { sprig(q, m, s * half * 0.45, -h * 0.2, s > 0 ? -1 : Math.PI + 1, h * 0.3, 0.1, 0, 0.04); if (dense) { curl(q, m, s * half * 0.5, -h * 0.55, h * 0.13, -s, 0, 0.06); curl(q, m, s * half * 0.3, -h * 0.8, h * 0.09, s, 0, 0.05); stroke(q, m, [[s * half * 0.12, -h * 0.35], [s * half * 0.34, -h * 0.48], [s * half * 0.62, -h * 0.72], [s * half * 0.4, -h * 0.9]], 0.045, 0.045, 3); for (let k = 0; k < 3; k++) q.ball(m, [s * half * 0.86, -h * 0.76 - k * 0.075, 0.02], [0.035, 0.04, 0.03], 4); } });
  }
  palmette(q, m, 0, -h * (dense ? 0.62 : 0.72), 0, half * 0.55, h * 0.42, 0.06, 5); if (dense) q.detail(0.05, () => { for (let k = 0; k < 4; k++) q.ball(m, [0, -h * 0.68 - k * 0.075, 0.02], [0.045 - k * 0.006, 0.04, 0.035], 4); });
}); };
/** gate and shop window under the two bays: square pilasters with scrolls, over them long volutes that lean against the arch, a pair of fluted brackets under the bay */
export const volutePortal = (half: number, spring: number, y: number, m: Mat, foot: Mat): Draw => (p, { x0: x }) => {
  for (const s of [-1, 1]) {
    const c = x + s * (half + 0.24); p.box(m, c - 0.26, c + 0.26, 0.75, spring - 0.12, 0, 0.12); p.box(m, c - 0.18, c + 0.18, 0.9, spring - 0.5, 0.12, 0.18); p.box(foot, c - 0.32, c + 0.32, 0, 0.75, 0, 0.2); p.prism(foot, [[c - 0.32, 0.75], [c + 0.32, 0.75], [c + 0.26, 0.9], [c - 0.26, 0.9]], 0, 0.16);
    p.box(m, c - 0.34, c + 0.34, spring - 0.12, spring, 0, 0.3, true); p.box(m, c - 0.3, c + 0.3, spring - 0.2, spring - 0.12, 0, 0.22, true); for (const g of [-1, 1]) curl(p, m, c + g * 0.18, spring - 0.42, 0.12, g, 0.12, 0.27);
    // volute: a fat scroll at the foot, its arm climbs to the bracket
    curl(p, m, c + s * 0.05, spring + 0.28, 0.27, s, 0, 0.3); const arm: Pt[] = [[c + s * 0.3, spring + 0.32], [c + s * 0.16, spring + 0.68], [c - s * 0.12, spring + 0.95], [x + s * half * 0.62, y - 0.36], [x + s * half * 0.7, y - 0.16]]; stroke(p, m, arm, 0.24, 0.2); p.detail(0.07, () => { stroke(p, m, arm.map(([a, b]): Pt => [a - s * 0.13, b - 0.12]), 0.07, 0.14); for (const t of [0.35, 0.7]) sprig(p, m, c - s * t * 0.5, spring + 0.5 + t * 0.55, s > 0 ? 0.7 : Math.PI - 0.7, 0.3, 0.13, 0.05, 0.08); });
    const b = x + s * half * 0.5; p.box(m, b - 0.17, b + 0.17, y - 0.3, y, 0, 0.62); p.limb(m, [b - 0.19, y - 0.26, 0.56], [b + 0.19, y - 0.26, 0.56], 0.13, 0.13, 8); p.limb(m, [b - 0.18, y - 0.44, 0.2], [b + 0.18, y - 0.44, 0.2], 0.12, 0.12, 8); p.box(m, b - 0.15, b + 0.15, y - 0.46, y - 0.26, 0, 0.42);
  }
  for (const [e, f, d] of [[0, 0.1, 0.06], [0.1, 0.17, 0.11]]) p.arc(m, x, spring, half + e, half + f, 0, d, 0, Math.PI, 16);
  p.detail(0.06, () => { palmette(p, m, x, spring + half + 0.2, 0.05, 0.5, 0.42, 0.12, 5); for (const s of [-1, 1]) curl(p, m, x + s * 0.34, spring + half + 0.3, 0.12, -s, 0.03, 0.14); });
};
/** openings with small rounded shoulders in a flat moulded frame: [middle, half width, head] */
export const shoulders = (list: Array<[number, number, number]>, m: Mat, wall: Mat): Draw => (p) => { for (const [x, w, hi] of list) for (const s of [-1, 1]) {
  const r = 0.26, c = [x + s * (w - 0), hi - r], n = 5; for (let i = 0; i < n; i++) { const [a, b] = [(i / n) * Math.PI * 0.5, ((i + 1) / n) * Math.PI * 0.5], P = (t: number): Pt => [c[0] - s * r + s * Math.sin(t) * r, c[1] + Math.cos(t) * r], [A, B] = [P(a), P(b)]; for (const z of [0.004]) p.tri(wall, [x + s * w, hi, z], ...(s > 0 ? [[A[0], A[1], z], [B[0], B[1], z]] : [[B[0], B[1], z], [A[0], A[1], z]]) as [[number, number, number], [number, number, number]]); p.limb(m, [A[0], A[1], 0.03], [B[0], B[1], 0.03], 0.045, 0.045, 4); }
} };
/** wreath of iron with a green lantern in it, on an arm of vine */
export const wreathSign: Draw = (p, { x0: x, y }) => {
  const z = 1.45; p.box(IRON, x - 0.03, x + 0.03, y - 1.5, y + 0.45, 0, 0.05); p.limb(IRON, [x, y + 0.5, 0.02], [x, y + 0.56, 1.95], 0.022, 0.018, 5);
  p.detail(0.05, () => { const arm = Array.from({ length: 9 }, (_, i): [number, number, number] => { const t = i / 8; return [x, y - 1.3 + 1.75 * Math.sin(t * Math.PI * 0.5), 0.05 + 1.3 * t * t]; }); for (let i = 0; i < 8; i++) { p.limb(IRON, arm[i], arm[i + 1], 0.024, 0.024, 5); const [, b, c] = arm[i]; for (const s of [-1, 1]) p.ball(IRON, [x + s * 0.06, b + 0.1 * s, c + 0.08], [0.03, 0.08, 0.08], 5); } for (const [a, b, r] of [[-0.35, 0.3, 0.2], [-0.85, 0.2, 0.15], [0.15, 0.45, 0.16]]) for (let k = 0; k < 9; k++) { const [s, t] = [(k / 9) * 5.6, ((k + 1) / 9) * 5.6]; p.limb(IRON, [x, y + a + Math.sin(s) * r, b + Math.cos(s) * r], [x, y + a + Math.sin(t) * r, b + Math.cos(t) * r], 0.016, 0.016, 4); } });
  for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2; p.ball('#23261f', [x + (k % 2 ? 0.04 : -0.04), y - 0.12 + Math.sin(a) * 0.52, z + Math.cos(a) * 0.4], [0.075, 0.1, 0.1], 5); }
  p.lathe('glow#5f8a5c', [[0.08, y - 0.46], [0.16, y - 0.08]], x, z, 6); p.lathe('metal#6b3a30', [[0.2, y - 0.08], [0.1, y + 0.06], [0.03, y + 0.18], [0, y + 0.2]], x, z, 6); p.limb(IRON, [x, y + 0.18, z], [x, y + 0.55, z], 0.012, 0.012, 4);
};
/** wavy sheets of green copper on the bays: half width, depth */
export const copperCap = (half: number, d: number, m: Mat): Draw => (p, { x0: x, y }) => {
  const n = 14, edge = Array.from({ length: n + 1 }, (_, i): [number, number, number] => { const a = Math.PI * (i / n), c = -Math.cos(a); return [x + Math.sign(c) * Math.pow(Math.abs(c), 0.72) * half, y + 0.05 + 0.05 * Math.sin(i * 1.9), d * Math.pow(Math.sin(a), 0.6)]; }), top = edge.map(([u], i): [number, number, number] => [x + (u - x) * 0.93, y + 0.42 + 0.05 * Math.sin(i * 1.3), 0.02]);
  for (let i = 0; i < n; i++) { p.quad(m, edge[i], edge[i + 1], top[i + 1], top[i], i % 2 ? 0.93 : 1); const [a, b] = [edge[i], edge[i + 1]]; p.quad(m, [a[0], a[1] - 0.07, a[2]], [b[0], b[1] - 0.07, b[2]], b, a, 0.85); p.limb(m, edge[i], top[i], 0.022, 0.018, 4); }
};
/** a round bay swells below its windows, a sill runs round it */
export const bellies = (o: Bay, wall: Mat, trim: Mat): Draw => (p, { x0: x }) => { const q = new Part(), path = bayPath(o), y = o.rows[0][0], s = o.wins[0][0]; q.curve(() => q.run(path, [[0, y + 0.16], [0.1, y + 0.3], [0.13, y + 0.5], [0.08, y + 0.72], [0, s - 0.2]], wall)); q.run(path, [[0, s - 0.17], [0.09, s - 0.12], [0.13, s - 0.05], [0.13, s], [0, s + 0.03]], trim); p.add(q, x, 0, 0); };

// ---------------------------------------------------------------- 11, Zur goldenen Kugel
/** bowed balcony with turned balusters over a hollow ribbed bell, a bracket with a tassel on both sides: half width, depth */
export const bowBalcony = (half: number, d: number, m: Mat): Draw => (p, { x0: x, y }) => stamp(p, `ah bow ${m}${half}${d}`, x, y, 0, (q) => {
  const n = 16, at = (t: number, i: number): Pt => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * half * t, 0.02 + Math.pow(Math.sin(a), 0.8) * d * t]; }, bell: Pt[] = [[0.62, -0.98], [0.66, -0.7], [0.76, -0.46], [0.94, -0.3], [1.02, -0.26], [1.02, -0.18], [1.08, -0.12], [1.08, 0]];
  q.curve(() => { for (let k = 0; k + 1 < bell.length; k++) for (let i = 0; i < n; i++) { const [[s, a], [t, b]] = [bell[k], bell[k + 1]], [e, f, g, h] = [at(s, i), at(s, i + 1), at(t, i + 1), at(t, i)]; q.quad(m, [e[0], a, e[1]], [f[0], a, f[1]], [g[0], b, g[1]], [h[0], b, h[1]], k < 3 && i % 2 ? 0.9 : 1); } });
  for (let i = 0; i < n; i++) { const [a, b] = [at(1.08, i), at(1.08, i + 1)]; q.quad(m, [a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 0, 0], [a[0], 0, 0]); }
  const path = Array.from({ length: n + 1 }, (_, i) => at(0.94, i)); for (const [a, b] of [[0.02, 0.18], [0.82, 1]]) q.run(path, [[-0.1, b], [-0.1, a], [0.1, a], [0.1, b], [-0.1, b]], m);
  for (let i = 1; i < n; i++) { const [u, v] = at(0.94, i); q.baluster(m, u, v, 0.18, 0.82, 0.085); }
  for (const s of [-1, 1]) { const u = s * (half + 0.12); q.box(m, u - 0.2, u + 0.2, 0, 1.04, 0, 0.36, true); q.box(m, u - 0.26, u + 0.26, 1.04, 1.14, 0, 0.42, true); q.box(m, u - 0.26, u + 0.26, -0.26, 0, 0, 0.46, true); q.box(m, u - 0.17, u + 0.17, -0.72, -0.26, 0, 0.26, true); curl(q, m, u, -0.46, 0.18, s, 0.06, 0.4); q.detail(0.07, () => { mask(q, m, u, -0.78, 0.18, 0.34); for (let k = 0; k < 4; k++) q.ball(m, [u, -1.04 - k * 0.1, 0.1], [0.08 - k * 0.015, 0.07, 0.07], 5); q.urn(m, u, 1.14, 0.2, 0.42); }); }
});
/** capital of the flat strips: scrolls over an apron of leaves with a tail */
export const leafCaps = (xs: number[], y: number, w: number, m: Mat): Draw => (p) => { for (const x of xs) stamp(p, `ah leafcap ${m}${w}`, x, y, 0, (q) => { const r = w / 2; q.box(m, -r - 0.1, r + 0.1, -0.1, 0, 0, 0.3, true); for (const s of [-1, 1]) { curl(q, m, s * r * 0.78, -0.28, 0.17, s, 0.08, 0.3); q.detail(0.06, () => { stroke(q, m, [[s * r * 0.85, -0.46], [s * r * 0.5, -0.72], [0, -0.98]], 0.09, 0.14, 3); leaf(q, m, [s * 0.1, -0.35], [s * r * 0.6, -0.72], 0.16, 0.1, 0.06, 0, true); }); } palmette(q, m, 0, -0.62, 0.08, w * 0.6, 0.46, 0.12, 5); q.detail(0.05, () => { for (let k = 0; k < 5; k++) q.ball(m, [0, -1.02 - k * 0.12, 0.1], [0.08 - k * 0.01, 0.07, 0.05], 5); }); }); };
/** oval hollows with a scrolled rim in the slanting walls beside the gate: [middle, y, half width, half height] */
export const niches = (list: Array<[number, number, number, number]>, m: Mat, dark: Mat): Draw => (p) => { for (const [x, y, a, b] of list) { const n = 16, at = (k: number, f: number, z: number): [number, number, number] => { const t = (k / n) * Math.PI * 2; return [x + Math.cos(t) * a * f, y + Math.sin(t) * b * f, z]; }; for (let k = 0; k < n; k++) { p.tri(dark, [x, y, 0.012], at(k, 0.96, 0.012), at(k + 1, 0.96, 0.012)); p.quad(m, at(k, 0.95, 0.07), at(k, 1.16, 0.07), at(k + 1, 1.16, 0.07), at(k + 1, 0.95, 0.07)); p.quad(m, at(k, 1.16, 0), at(k + 1, 1.16, 0), at(k + 1, 1.16, 0.07), at(k, 1.16, 0.07)); p.quad(m, at(k, 0.95, 0.01), at(k, 0.95, 0.07), at(k + 1, 0.95, 0.07), at(k + 1, 0.95, 0.01)); } } };
/** block of grey sheet metal and glass that stands on the ledge of the end parts, a glass roof bent over it: from, to, foot, head, crown, depth */
export const glassLoft = (a: number, b: number, y0: number, y1: number, y2: number, deep: number, wins: Array<[number, number]>): Draw => (p) => {
  const m: Mat = 'metal#8f989d'; p.wall(m, a, b, y0, y1, wins.map(([x, w]) => ({ x, w, lo: y0 + 0.2, hi: y1 - 0.3 })), -0.12, 0.2); for (const [x, w] of wins) p.pane({ x, w, lo: y0 + 0.2, hi: y1 - 0.3 }, -0.25, 'metal#5d6569', 1, 1);
  for (const [u, s] of [[a, -1], [b, 1]] as Pt[]) { const c: Array<[number, number, number]> = [[u, y0, -0.12], [u, y1, -0.12], [u, y1, -deep], [u, y0, -deep]]; if (s > 0) p.quad(m, c[0], c[3], c[2], c[1]); else p.quad(m, c[3], c[0], c[1], c[2]); }
  p.box(m, a - 0.05, b + 0.05, y1 - 0.1, y1 + 0.05, -deep, 0, true);
  const n = 8, at = (k: number): Pt => { const t = (k / n) * Math.PI * 0.5; return [-0.35 - (1 - Math.cos(t)) * (deep - 0.35), y1 + 0.05 + Math.sin(t) * (y2 - y1)]; };
  for (let k = 0; k < n; k++) { const [[z0, u], [z1, v]] = [at(k), at(k + 1)]; p.quad(k > 1 && k < 6 ? 'metal#59686f' : m, [a, u, z0], [b, u, z0], [b, v, z1], [a, v, z1]); for (let i = 0; i <= 3; i++) { const x = a + 0.04 + ((b - a - 0.08) * i) / 3; p.limb('metal#b4bbbe', [x, u, z0 + 0.03], [x, v, z1 + 0.03], 0.035, 0.035, 4); } for (const [x, s] of [[a, -1], [b, 1]] as Pt[]) { const f: Array<[number, number, number]> = [[x, u, z0], [x, v, z1], [x, y1, z1], [x, y1, z0]]; if (s > 0) p.quad('metal#7a868c', f[3], f[2], f[1], f[0]); else p.quad('metal#7a868c', f[0], f[1], f[2], f[3]); } }
};
/** name of the insurers over a glass door: a white field with the lion, a red one with the name */
export const lionBoard = (w: number, h: number): Draw => (p, { x0: x, y }) => { p.box('#a32a2c', x - w * 0.24, x + w / 2, y, y + h, 0, 0.12); p.box('#dcdad4', x - w / 2, x - w * 0.24, y, y + h, 0, 0.12); p.text('#e2e0da', 'GENERALI', x + w * 0.13, y + h * 0.3, h * 0.42, 0.122, 0.006, 6, true); p.detail(0.03, () => { const c = x - w * 0.37; p.ball('#a32a2c', [c, y + h * 0.55, 0.12], [h * 0.2, h * 0.16, 0.01], 7); p.ball('#a32a2c', [c - h * 0.16, y + h * 0.74, 0.12], [h * 0.1, h * 0.11, 0.01], 6); for (const u of [-0.12, 0.12]) p.box('#a32a2c', c + u * h - 0.02, c + u * h + 0.02, y + h * 0.2, y + h * 0.5, 0.12, 0.128); }); };
