import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { settle } from './councilKit';
import { chance, plants, sprig, type Pt } from './laneKit';
import { acan, banded, bigCornice, BLACK, CAP, column, crown, FIELD, IRON, JOINT, LEAD, sash, strip, TRIM, volute, WALL } from './vorlaufhofParts';
import { cheek, hung } from './wollzeileOdd';

/** The round corner of the Vorlauf-Hof. It is drawn flat, x along the wall from the middle of the corner, and bent round afterwards. */
type V3 = [number, number, number];
const C: Pt = [197.4, -670.5], T: Pt = [0.8412, -0.5407], N: Pt = [0.5407, 0.8412], R = 3.65;
export const X0 = -5.65, X1 = 5.32;
const COL = 1.6, SIDE = 3.27, OUT = 4.86, G = 0.875, BLUE: Mat = 'sash#2c3a57', STONE = '#a9aaa4', DARK: Mat = 'sash#292b2f';

/** bends what is drawn flat round the corner; long faces are cut into strips, faces that run round are shaded as one */
export const bend = (q: Part): Part => {
  const out = new Part(), step = 0.5, { pos } = q, groups = new Map<string, number[]>();
  const put = (v: V3): V3 => { const a = v[0] / R, r = R + v[2], [s, c] = [Math.sin(a) * r, Math.cos(a) * r]; return [C[0] + s * T[0] + c * N[0], v[1], C[1] + s * T[1] + c * N[1]]; };
  const draw = (i: number, soft: boolean): void => {
    const t: V3[] = [0, 3, 6].map((k): V3 => [pos[i * 9 + k], pos[i * 9 + k + 1], pos[i * 9 + k + 2]]), m = q.tint[i], light = q.light[i], xs = t.map((v) => v[0]), [a, b] = [Math.min(...xs), Math.max(...xs)], glass = /^(glass|warm|shop)/.test(String(m));
    const set = (u: V3, v: V3, w: V3, cut: boolean): void => { out.tri(m, put(u), put(v), put(w), light); const n = out.tint.length - 1; if (soft) out.slim[n] = q.slim[i]; else out.like(q, i, cut); };
    if (glass || b - a <= step * 1.05) return set(t[0], t[1], t[2], false);
    const n = Math.ceil((b - a) / step - 1e-6), clip = (l: V3[], x: number, s: number): V3[] => l.flatMap((v, k) => { const w = l[(k + 1) % l.length], [d, e] = [(v[0] - x) * s, (w[0] - x) * s], r: V3[] = d >= 0 ? [v] : []; if (d * e < 0) { const f = d / (d - e); r.push([v[0] + (w[0] - v[0]) * f, v[1] + (w[1] - v[1]) * f, v[2] + (w[2] - v[2]) * f]); } return r; });
    for (let k = 0; k < n; k++) { const l = clip(clip(t, a + ((b - a) * k) / n, 1), a + ((b - a) * (k + 1)) / n, -1); for (let j = 1; j + 1 < l.length; j++) set(l[0], l[j], l[j + 1], true); }
  };
  for (let i = 0; i < q.tint.length; i++) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = pos.subarray(i * 9, i * 9 + 9), u = [bx - ax, by - ay, bz - az], v = [cx - ax, cy - ay, cz - az], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1;
    if (q.soft[i] || Math.abs(n[0] / l) > 0.01 || Math.abs(n[1] / l) > 0.99 || /^(glass|warm|shop)/.test(String(q.tint[i]))) { draw(i, false); continue; }
    const key = `${(n[1] / l).toFixed(2)} ${(n[2] / l).toFixed(2)} ${((n[1] * ay + n[2] * az) / l).toFixed(2)}`, list = groups.get(key); if (list) list.push(i); else groups.set(key, [i]);
  }
  for (const list of groups.values()) out.curve(() => { for (const i of list) draw(i, true); });
  return out;
};
/** half an oval of points before the wall */
const oval = (x: number, a: number, d: number, n = 14): Pt[] => Array.from({ length: n + 1 }, (_, i): Pt => { const t = Math.PI * (1 - i / n); return [x + Math.cos(t) * a, Math.sin(t) * d]; });
const loft = (q: Part, m: Mat, x: number, rows: Array<[number, number, number]>, n = 14): void => q.curve(() => { for (let k = 0; k + 1 < rows.length; k++) { const [a, b] = [rows[k], rows[k + 1]], [p, r] = [oval(x, a[0], a[1], n), oval(x, b[0], b[1], n)]; for (let i = 0; i < n; i++) q.quad(m, [p[i][0], a[2], p[i][1]], [p[i + 1][0], a[2], p[i + 1][1]], [r[i + 1][0], b[2], r[i + 1][1]], [r[i][0], b[2], r[i][1]]); } });
const cover = (q: Part, m: Mat, x: number, a: number, d: number, y: number, n = 14): void => { const p = oval(x, a, d, n); for (let i = 0; i < n; i++) q.tri(m, [x, y, 0], [p[i][0], y, p[i][1]], [p[i + 1][0], y, p[i + 1][1]]); };

/** two lights with a pier between them */
const pair = (q: Part, x: number, lo: number, h: number, z: number, seed: number): void => {
  for (const s of [-1, 1]) sash(q, x + s * 0.505, lo, 0.74, h, z, seed + s, { one: true }); q.box(WALL, x - 0.135, x + 0.135, lo, lo + h, z, z + 0.16, true); q.box(TRIM, x - 0.08, x + 0.08, lo + 0.2, lo + h - 0.45, z + 0.16, z + 0.185, true); q.box(TRIM, x - 0.165, x + 0.165, lo + h - 0.2, lo + h - 0.12, z, z + 0.2, true); q.box(TRIM, x - 0.165, x + 0.165, lo, lo + 0.12, z, z + 0.19, true);
};
const lower = (q: Part): void => {
  const piers: Pt[] = [[X0, -SIDE - G], [-SIDE + G, -G], [G, SIDE - G], [SIDE + G, X1]], mouths = [-SIDE, 0, SIDE];
  // ground floor: plain piers on a stone foot, door in the middle and a shop window on each side
  for (const [a, b] of piers) { q.box(WALL, a, b, -2, 4.2, -0.5, 0, true); q.box(STONE, a - 0.03, b + 0.03, -2, 0.45, -0.5, 0.05, true); } q.box(WALL, X0, X1, 4.2, 4.3, -0.5, 0.0, true); banded(q, X0, X1, 4.3, 5.46, 3, 0); q.box(TRIM, X0, X1, 5.46, 5.54, -0.4, 0.05, true);
  q.box(TRIM, -G - 0.16, -G, 0.45, 4.2, -0.1, 0.03, true); q.box(TRIM, G, G + 0.16, 0.45, 4.2, -0.1, 0.03, true); q.box(TRIM, -G - 0.16, G + 0.16, 4.2, 4.36, -0.1, 0.035, true); q.prism(TRIM, [[-0.11, 4.14], [0.11, 4.14], [0.17, 4.6], [-0.17, 4.6]], 0, 0.1);
  { const z = -0.4; q.box(DARK, -G, G, -1, 0.06, z - 0.05, z + 0.05, true); for (const s of [-1, 1]) { q.pane({ x: s * 0.31, w: 0.6, lo: 0.06, hi: 2.72 }, z, DARK, 1, 1, 0.06, '#33393c'); q.pane({ x: s * 0.745, w: 0.26, lo: 0.06, hi: 2.72 }, z, DARK, 1, 1, 0.04, '#33393c'); q.box('metal#b9bbbb', s * 0.09 - 0.015, s * 0.09 + 0.015, 0.75, 1.75, z + 0.08, z + 0.11, true); } q.box(DARK, -G, G, 2.7, 2.86, z, z + 0.1, true); q.pane({ x: 0, w: 2 * G, lo: 2.86, hi: 4.2 }, z, DARK, 1, 1, 0.07, '#2c3134'); q.box('#8f8c84', -G - 0.1, G + 0.1, -2, 0.02, -0.5, 0.16, true); }
  for (const s of [-1, 1]) { const x = s * SIDE, z = -0.34; q.box(BLUE, x - G, x + G, -2, 0.42, z - 0.1, z + 0.06, true); q.shop('fashion', x - G, x + G, 0.42, 4.14, z, { frame: '#2c3a57', unit: [x - G, x + G], seed: s > 0 ? 0.31 : 0.74 }); for (const u of [-G + 0.04, G - 0.04]) q.box(BLUE, x + u - 0.04, x + u + 0.04, 0.42, 4.2, z, z + 0.07, true); q.box(BLUE, x - G, x + G, 4.1, 4.2, z, z + 0.08, true); }
  // the name of the shop on an upright board
  q.box('#6c6d6a', -COL - 0.2, -COL + 0.2, 1.1, 3.22, 0, 0.035, true); { const t = new Part(); t.text('sash#1f2021', 'BLAULICHT', 0, -0.1, 0.2, 0, 0.006, 6.6, true); const { pos } = t; for (let i = 0; i < pos.length; i += 3) { const [a, b] = [pos[i], pos[i + 1]]; pos[i] = -b; pos[i + 1] = a * 1.05; } q.add(t, -COL, 2.16, 0.037); }
  // the two banded storeys
  for (const [a, b] of piers) { banded(q, a, b, 5.52, 7.76, 7); banded(q, a, b, 9.0, 11.36, 7); q.box(WALL, a, b, 11.36, CAP, -0.45, 0, true); }
  mouths.forEach((x, k) => {
    pair(q, x, 5.54, 2.16, -0.32, k * 5 + 1); q.box(WALL, x - G, x + G, 7.7, 7.9, -0.45, -0.02, true); pair(q, x, 9.0, 2.23, -0.32, k * 5 + 3);
    q.box(WALL, x - G - 0.02, x + G + 0.02, 11.23, CAP, -0.45, -0.02, true); for (const u of [-3, -2, -1, 1, 2, 3]) { const a = u * 0.27, b = u * 0.36; q.prism(JOINT, [[x + a - 0.014, 11.24], [x + a + 0.014, 11.24], [x + b + 0.014, 11.98], [x + b - 0.014, 11.98]], -0.02, -0.014); } hung(q, TRIM, [[0, 0], [0.05, 0.02], [0.05, 0.1], [0, 0.12]], x - G - 0.02, x + G + 0.02, 11.98, -0.02);
  });
  // the piers under the columns step forward
  for (const s of [-1, 1]) for (const [x, e, d] of [[s * COL, 0.52, 0.3], [s * OUT, 0.42, 0.24]]) { const [a, b] = [Math.max(X0, x - e), Math.min(X1, x + e)]; banded(q, a, b, 9.0, 11.36, 7, d, 0); q.box(WALL, a, b, 11.36, CAP - 0.1, 0, d, true); q.run([[a, 0], [a, d], [b, d], [b, 0]], [[0, 11.98], [0.05, 12.0], [0.09, 12.07], [0.12, 12.08], [0.12, 12.13], [-0.1, 12.2]], TRIM); q.box(LEAD, a - 0.1, b + 0.1, 12.125, 12.14, 0, d + 0.115, true); }
  { const c = new Part(); bigCornice(c, X0 - 0.12, X1 + 0.12); q.add(c, 0, 0, 0.04); } q.dentils(TRIM, X0, X1, 8.46, 8.56, 0.14, 0.24, 0.15, 0.09);
};

/** the woman with sword and shield in the niche, 1.75 m tall, feet at the origin */
const woman = (q: Part, m: Mat): void => {
  q.box(m, -0.33, 0.3, -0.02, 0.05, -0.2, 0.2, true);
  // skirt with folds, the left knee free
  q.lathe(m, [[0.2, 0.1], [0.215, 0.2], [0.2, 0.55], [0.2, 0.8], [0.165, 0.98], [0.15, 1.05]], -0.02, 0, 14); q.lathe(m, [[0.15, 1.03], [0.165, 1.12], [0.185, 1.26], [0.17, 1.38], [0.1, 1.46], [0.055, 1.5], [0.052, 1.56]], 0, 0, 12);
  [[-0.17, 0.02], [-0.11, 0.05], [-0.05, 0.03], [0.02, 0.06], [0.2, 0.1]].forEach(([x, l], k) => q.limb(m, [x * 0.72, 0.98, 0.13 - Math.abs(x) * 0.25], [x + (k - 2) * 0.012, 0.07 + l, 0.2 - Math.abs(x) * 0.45], 0.022, 0.036, 5));
  q.limb(m, [0.07, 0.94, 0.1], [0.13, 0.56, 0.23], 0.105, 0.078, 8); q.limb(m, [0.13, 0.56, 0.23], [0.14, 0.12, 0.13], 0.076, 0.048, 8); q.ball(m, [0.15, 0.07, 0.2], [0.05, 0.045, 0.1], 7); q.ball(m, [-0.06, 0.07, 0.21], [0.05, 0.045, 0.09], 7);
  // belt of scales, breast, neck, head with thick hair
  for (let k = 0; k < 7; k++) { const a = (k - 3) * 0.42; q.ball(m, [Math.sin(a) * 0.17, 1.0 - 0.02 * Math.cos(a), Math.cos(a) * 0.15], [0.045, 0.06, 0.03], 6); } for (const s of [-1, 1]) q.ball(m, [s * 0.075, 1.29, 0.14], [0.07, 0.07, 0.055], 8); q.ball(m, [0, 1.2, 0.17], [0.05, 0.03, 0.03], 5);
  q.ball(m, [0, 1.625, 0.03], [0.072, 0.095, 0.085], 10); q.ball(m, [0, 1.62, 0.115], [0.014, 0.025, 0.018], 5); for (let k = 0; k < 9; k++) { const a = Math.PI * (-0.12 + (k * 1.24) / 8); q.ball(m, [Math.cos(a) * 0.082, 1.645 + Math.sin(a) * 0.075, 0.03 + (k % 2) * 0.012], [0.036, 0.036, 0.05], 5); } for (const s of [-1, 1]) q.ball(m, [s * 0.075, 1.56, 0.02], [0.03, 0.05, 0.035], 5);
  // right arm hangs to the shield, left hand on the hip
  q.ball(m, [-0.19, 1.38, 0.02], [0.075, 0.08, 0.075], 7); q.limb(m, [-0.2, 1.36, 0.02], [-0.3, 1.1, 0.03], 0.058, 0.044, 7); q.limb(m, [-0.3, 1.1, 0.03], [-0.36, 0.86, 0.12], 0.044, 0.03, 7); q.ball(m, [-0.36, 0.82, 0.13], [0.035, 0.05, 0.035], 6);
  q.ball(m, [0.19, 1.38, 0.02], [0.08, 0.08, 0.075], 7); q.limb(m, [0.2, 1.36, 0.02], [0.35, 1.13, 0.04], 0.06, 0.045, 7); q.limb(m, [0.35, 1.13, 0.04], [0.14, 1.03, 0.19], 0.044, 0.032, 7); q.ball(m, [0.12, 1.03, 0.2], [0.045, 0.035, 0.03], 6);
  // the shield seen on its edge, the cloak over the other arm
  q.prism(m, [[-0.2, 0.05], [-0.13, 0.05], [-0.26, 0.86], [-0.42, 0.82]], 0.02, 0.17); q.box(m, -0.43, -0.22, 0.8, 0.85, 0.06, 0.22, true); for (const [x0, y0, x1, y1, r] of [[0.33, 1.14, 0.3, 0.72, 0.06], [0.27, 1.05, 0.26, 0.6, 0.055], [0.34, 0.86, 0.22, 0.42, 0.045], [0.2, 0.96, 0.33, 0.8, 0.04]]) q.limb(m, [x0, y0, 0.04], [x1, y1, 0.02], r, r * 0.8, 6);
};
/** the niche with its pilasters, broken hood and shell */
const shrine = (q: Part): void => {
  const w = 0.53, sp = 14.47, foot = 12.72, n = 10; q.curve(() => { const at = (k: number, y: number, r: number): V3 => { const a = Math.PI * (1 - k / n); return [Math.cos(a) * r, y, -0.02 - Math.sin(a) * r * 0.82]; }, rows: Array<[number, number]> = [[foot, w], [sp, w], ...[1, 2, 3, 4, 5].map((i): [number, number] => [sp + w * Math.sin((i * Math.PI) / 10), w * Math.cos((i * Math.PI) / 10)])]; for (let j = 0; j + 1 < rows.length; j++) for (let k = 0; k < n; k++) q.quad(FIELD, at(k, rows[j][0], rows[j][1]), at(k + 1, rows[j][0], rows[j][1]), at(k + 1, rows[j + 1][0], rows[j + 1][1]), at(k, rows[j + 1][0], rows[j + 1][1]), 0.9); });
  q.arc(TRIM, 0, sp, w, w + 0.09, 0, 0.05, 0, Math.PI, 16); for (const s of [-1, 1]) q.box(TRIM, Math.min(s * w, s * (w + 0.09)), Math.max(s * w, s * (w + 0.09)), foot, sp, 0, 0.05, true);
  loft(q, TRIM, 0, [[0.52, 0.3, 12.7], [0.5, 0.28, 12.8], [0.36, 0.22, 12.92], [0.32, 0.2, 13.0]]); cover(q, TRIM, 0, 0.32, 0.2, 13.0); q.box(TRIM, -0.33, 0.33, 12.72, 13.0, -0.3, 0.02, true); { const f = new Part(); woman(f, TRIM); q.add(f, 0, 13.0, 0.0, 0, 1.03); }
  for (const s of [-1, 1]) {
    const x = s * 0.79; q.box(WALL, x - 0.135, x + 0.135, 12.7, 14.6, 0, 0.07, true); q.box(TRIM, x - 0.17, x + 0.17, 12.68, 12.79, 0, 0.11, true); for (const y of [13.17, 13.37]) q.box(TRIM, x - 0.16, x + 0.16, y, y + 0.03, 0, 0.1, true); q.box(FIELD, x - 0.13, x + 0.13, 13.2, 13.37, 0, 0.075, true); for (let k = 0; k < 5; k++) sprig(q, TRIM, x, 13.21, Math.PI * (0.14 + k * 0.18), 0.13, 0.055, 0.076, 0.025);
    // ionic capital and the scroll that carries the hood
    q.box(TRIM, x - 0.15, x + 0.15, 14.58, 14.62, 0, 0.1, true); for (const u of [-1, 1]) volute(q, TRIM, x + u * 0.135, 14.72, 0.075, -u, 0.03, 0.14); q.box(TRIM, x - 0.12, x + 0.12, 14.66, 14.8, 0, 0.12, true); q.ball(TRIM, [x, 14.77, 0.13], [0.05, 0.05, 0.03], 7); q.box(TRIM, x - 0.17, x + 0.17, 14.8, 14.87, 0, 0.15, true); cheek(q, TRIM, [[0, 14.87], [0.1, 14.87], [0.12, 14.95], [0.1, 15.02], [0.2, 15.1], [0.24, 15.17], [0, 15.17]], x, 0.2);
    // half of the broken hood: cornice, arched wing with its scroll, shell under it
    const [a, b] = [s * 0.5, s * 1.0], lo = Math.min(a, b), hi = Math.max(a, b); for (const [y0, y1, d, e] of [[15.17, 15.25, 0.24, 0], [15.25, 15.33, 0.32, 0.08], [15.33, 15.45, 0.42, 0.18]]) q.box(TRIM, s < 0 ? lo - e : lo, s > 0 ? hi + e : hi, y0, y1, 0, d, true); q.box(TRIM, Math.min(0, a), Math.max(0, a), 15.17, 15.36, 0, 0.13, true); q.box(LEAD, s < 0 ? lo - 0.2 : lo, s > 0 ? hi + 0.2 : hi, 15.45, 15.468, 0, 0.44, true);
    const cx = s * 0.4, cy = 15.42, r = 0.57, A0 = s > 0 ? 0.03 : Math.PI * 0.44, A1 = s > 0 ? Math.PI * 0.56 : Math.PI * 0.97; q.arc(TRIM, cx, cy, r - 0.17, r - 0.05, 0, 0.32, A0, A1, 9); q.arc(TRIM, cx, cy, r - 0.05, r, 0, 0.4, A0, A1, 9); q.arc(LEAD, cx, cy, r, r + 0.018, 0, 0.41, A0, A1, 9);
    volute(q, TRIM, s * 0.33, 15.83, 0.14, s, 0.02, 0.4); q.ball(TRIM, [s * 0.33, 15.83, 0.41], [0.055, 0.055, 0.03], 7); q.curve(() => { for (let k = 0; k < 6; k++) { const t = Math.PI * (s > 0 ? 0.08 + k * 0.11 : 0.92 - k * 0.11); q.limb(TRIM, [s * 0.45, 15.47, 0.1], [s * 0.45 + Math.cos(t) * 0.3, 15.47 + Math.sin(t) * 0.26, 0.16], 0.02, 0.045, 5); } }); volute(q, TRIM, s * 0.45, 15.7, 0.06, s, 0.08, 0.2);
    // cloth hung from the cartouche
    for (let k = 0; k < 6; k++) { const t = k / 5; q.ball(TRIM, [s * (0.2 + t * 0.4), 15.13 - 0.12 * Math.sin(t * Math.PI) - t * 0.06, 0.14], [0.055, 0.075, 0.05], 6); } q.limb(TRIM, [s * 0.61, 15.1, 0.12], [s * 0.6, 14.86, 0.1], 0.03, 0.045, 6); volute(q, TRIM, s * 0.235, 15.42, 0.085, s, 0.1, 0.26); q.limb(TRIM, [s * 0.24, 15.35, 0.2], [s * 0.15, 15.05, 0.2], 0.045, 0.03, 6);
    // ledge and brackets under the niche
    q.box(TRIM, x - 0.17, x + 0.17, 12.1, 12.47, 0, 0.12, true); acan(q, TRIM, x, 12.14, 0.3, 0.24, 0.12, 0.08); for (const u of [-1, 1]) q.ball(TRIM, [x + u * 0.12, 12.14, 0.12], [0.05, 0.05, 0.05], 6); volute(q, TRIM, s * 1.1, 12.33, 0.09, s, 0, 0.05); q.limb(TRIM, [s * 1.05, 12.24, 0.03], [s * 1.12, 12.08, 0.03], 0.03, 0.02, 5); for (let k = 0; k < 7; k++) { const t = k / 6; q.ball(TRIM, [s * 0.58 * (1 - t), 12.38 - 0.26 * Math.sin((t * Math.PI) / 2), 0.08], [0.06, 0.055, 0.06], 6); sprig(q, TRIM, s * 0.58 * (1 - t), 12.36 - 0.26 * Math.sin((t * Math.PI) / 2), Math.PI * chance(k, s + 4) * 2, 0.12, 0.07, 0.1); }
  }
  q.box(FIELD, -0.17, 0.17, 15.05, 15.5, 0.12, 0.2, true); q.ball(TRIM, [0, 15.27, 0.2], [0.11, 0.17, 0.05], 9); q.arc(TRIM, 0, 15.27, 0.15, 0.2, 0.12, 0.25, -0.9, Math.PI + 0.9, 14); for (const s of [-1, 1]) volute(q, TRIM, s * 0.09, 15.56, 0.075, s, 0.12, 0.27); q.ball(TRIM, [0, 15.72, 0.18], [0.055, 0.075, 0.05], 7); for (const a of [0.25, 0.5, 0.75]) sprig(q, TRIM, 0, 15.58, Math.PI * a, 0.22, 0.12, 0.2, 0.05); acan(q, TRIM, 0, 14.96, 0.16, 0.26, 0.12, 0.1);
  const path: Pt[] = [[-1.2, 0], [-1.2, 0.1], [-1.0, 0.1], [-1.0, 0.18], [-0.58, 0.18], ...oval(0, 0.56, 0.42, 12).filter(([, z]) => z > 0.19), [0.58, 0.18], [1.0, 0.18], [1.0, 0.1], [1.2, 0.1], [1.2, 0]]; q.run(path, [[-0.04, 12.47], [0, 12.48], [0.02, 12.54], [0.05, 12.58], [0.07, 12.6], [0.07, 12.66]], TRIM); q.volume(path.map(([x, z]): Pt => [x * 1.02, z ? z + 0.06 : -0.1]), 12.655, 12.68, LEAD, LEAD);
  q.curve(() => { for (let k = 0; k < 13; k++) { const t = Math.PI * (1 - (k + 0.5) / 13), at = (r: number): Pt => [Math.cos(t) * r * 0.5, Math.sin(t) * r * 0.36 + 0.02]; q.limb(TRIM, [at(0.96)[0], 12.45, at(0.96)[1]], [at(0.75)[0], 12.27, at(0.75)[1]], 0.062, 0.05, 6); q.limb(TRIM, [at(0.75)[0], 12.27, at(0.75)[1]], [at(0.25)[0], 12.14, at(0.25)[1]], 0.05, 0.022, 6); } }); loft(q, TRIM, 0, [[0.06, 0.06, 12.04], [0.3, 0.2, 12.18], [0.44, 0.32, 12.3], [0.49, 0.37, 12.47]], 12);
};
/** arched opening of the upper storey with jambs of thin courses, imposts, ring and keystone */
const arched = (q: Part, x: number, lo: number, far: Pt): void => {
  const sp = 17.62; q.arc(TRIM, x, sp, 0.5, 0.57, 0, 0.05, 0, Math.PI, 14); q.arc(TRIM, x, sp, 0.57, 0.7, 0, 0.08, 0, Math.PI, 14); q.arc(TRIM, x, sp, 0.7, 0.74, 0, 0.1, 0, Math.PI, 14);
  for (const [a, b] of [[far[0], x - 0.5], [x + 0.5, far[1]]]) { hung(q, TRIM, [[0, 0], [0.04, 0.02], [0.05, 0.1], [0.1, 0.14], [0.1, 0.18], [0, 0.2]], a, b, sp - 0.2); q.detail(0.03, () => { for (let y = lo + 0.3; y < sp - 0.25; y += 0.27) q.flat(JOINT, a, b, y, y + 0.014, 0.003); }); }
  q.prism(TRIM, [[x - 0.09, sp + 0.5], [x + 0.09, sp + 0.5], [x + 0.15, sp + 0.86], [x - 0.15, sp + 0.86]], 0, 0.17); volute(q, TRIM, x - 0.1, sp + 0.84, 0.06, -1, 0.02, 0.2); volute(q, TRIM, x + 0.1, sp + 0.84, 0.06, 1, 0.02, 0.2); acan(q, TRIM, x, sp + 0.5, 0.3, 0.2, 0.17, 0.05);
  if (x) for (const s of [-1, 1]) { volute(q, TRIM, x + s * 0.32, sp + 0.86, 0.09, s, 0, 0.09); for (let k = 0; k < 5; k++) sprig(q, TRIM, x + s * (0.36 + k * 0.09), sp + 0.84 - k * 0.055, (s > 0 ? -0.1 : Math.PI + 0.1) - s * (k * 0.14 - (k % 2) * 0.9), 0.28, 0.15, 0.0, 0.07); } sash(q, x, lo, 1.0, sp + 0.5 - lo, -0.3, x + 9, { cross: (sp - 0.14 - lo) / (sp + 0.5 - lo), arch: true });
};
const balcony = (q: Part, x: number): void => {
  loft(q, TRIM, x, [[0.05, 0.05, 14.5], [0.2, 0.14, 14.62], [0.3, 0.2, 14.78], [0.36, 0.26, 14.9], [0.62, 0.42, 15.08], [0.8, 0.56, 15.2], [0.86, 0.6, 15.24], [0.9, 0.64, 15.26], [0.9, 0.64, 15.38], [0.86, 0.6, 15.4]]); cover(q, '#a9a49a', x, 0.86, 0.6, 15.4); q.ball(TRIM, [x, 14.62, 0.16], [0.16, 0.14, 0.09], 8); for (const s of [-1, 1]) { volute(q, TRIM, x + s * 0.24, 14.72, 0.12, s, 0, 0.17); for (let k = 0; k < 3; k++) sprig(q, TRIM, x + s * 0.32, 14.66 - k * 0.08, s > 0 ? 0.2 - k * 0.5 : Math.PI - 0.2 + k * 0.5, 0.34, 0.13, 0.0, 0.06); }
  // basket of wrought iron, swelling below
  const n = 20, at = (t: number, r: number, y: number): V3 => { const a = Math.PI * (1 - t); return [x + Math.cos(a) * (0.8 + r), y, Math.sin(a) * (0.56 + r)]; }; for (const [y, r, d] of [[15.5, 0.05, 0.014], [16.12, 0.02, 0.012], [16.32, 0.0, 0.022]]) for (let k = 0; k < n; k++) q.limb(IRON, at(k / n, r, y), at((k + 1) / n, r, y), d, d, 4);
  q.detail(0.03, () => { for (let k = 0; k <= n; k++) { const t = k / n; q.limb(IRON, at(t, -0.02, 15.4), at(t, 0.12, 15.62), 0.009, 0.009, 4); q.limb(IRON, at(t, 0.12, 15.62), at(t, 0.0, 16.32), 0.009, 0.009, 4); } for (let k = 0; k < 9; k++) for (const [y, r] of [[15.72, 0.1], [15.95, 0.08]]) { const c = at((k + 0.5) / 9, 0.12, y), a = Math.PI * (1 - (k + 0.5) / 9), g = new Part(); g.arc(IRON, 0, 0, r - 0.022, r, -0.004, 0.004, 0, Math.PI * 1.7, 9); q.add(g, c[0], c[1], c[2], Math.PI / 2 - a); } });
  plants(q, x - 0.6, x + 0.6, 15.62, 0.3, 0.3, 0.5, x + 11, x > 0 ? 'cloth#a4574a' : 'cloth#8e4a56');
};
const upper = (q: Part): void => {
  const w: Win[] = [{ x: 0, w: 1.0, lo: 16.18, hi: 18.12, arch: true }, { x: 0, w: 1.06, lo: 12.72, hi: 15.0, arch: true }]; q.wall(WALL, -SIDE + 1.24, SIDE - 1.24, CAP, 19.1, w, 0, 0.3); shrine(q); arched(q, 0, 16.18, [-1.27, 1.27]); q.box(TRIM, -0.72, 0.72, 16.0, 16.07, 0, 0.13, true); q.box(TRIM, -0.78, 0.78, 16.07, 16.16, -0.2, 0.2, true); q.box(LEAD, -0.79, 0.79, 16.16, 16.18, -0.28, 0.21, true); q.detail(0.03, () => { for (const s of [-1, 1]) for (let y = 12.95; y < 15.0; y += 0.25) q.flat(JOINT, s < 0 ? -1.27 : 0.94, s < 0 ? -0.94 : 1.27, y, y + 0.014, 0.003); });
  for (const s of [-1, 1]) {
    const x = s * SIDE, a = x - 1.24, b = x + 1.24, far: Pt = s > 0 ? [a, X1] : [X0, b], two = [-0.41, 0.41]; q.wall(WALL, far[0], far[1], CAP, 14.9, two.map((u) => ({ x: x + u, w: 0.58, lo: 12.66, hi: 14.72, arch: true })), 0, 0.3); q.wall(WALL, far[0], far[1], 14.9, 19.1, [{ x, w: 1.0, lo: 15.4, hi: 18.12, arch: true }], 0, 0.3);
    two.forEach((u, k) => { sash(q, x + u, 12.66, 0.58, 2.06, -0.28, k + s * 3 + 20, { one: true, arch: true, cross: 0.7 }); q.arc(TRIM, x + u, 14.43, 0.29, 0.36, 0, 0.05, 0, Math.PI, 12); }); for (const u of [-0.75, 0, 0.75]) { q.box(TRIM, x + u - 0.05, x + u + 0.05, 12.66, 14.4, 0, 0.05, true); q.box(TRIM, x + u - 0.08, x + u + 0.08, 14.32, 14.43, 0, 0.08, true); }
    q.box(TRIM, x - 0.95, x + 0.95, 12.44, 12.52, 0, 0.13, true); q.box(TRIM, x - 1.0, x + 1.0, 12.52, 12.62, -0.2, 0.2, true); q.box(LEAD, x - 1.01, x + 1.01, 12.62, 12.64, -0.26, 0.21, true); for (const u of [-0.62, 0, 0.62]) { q.ball(TRIM, [x + u, 12.36, 0.03], [0.13, 0.07, 0.07], 6); for (const v of [-1, 1]) sprig(q, TRIM, x + u, 12.36, v > 0 ? -0.15 : Math.PI + 0.15, 0.27, 0.1, 0.0, 0.05); }
    arched(q, x, 15.4, [a, b]); balcony(q, x); column(q, s * COL, 0.1); column(q, s * OUT, 0.06);
  }
};
const top = (q: Part): void => {
  // the ledge with the name of the house, then the low storey set back
  strip(q, X0 - 0.12, X1 + 0.12, [[0, 19.08], [0.4, 19.08], [0.42, 19.16], [0.47, 19.2], [0.47, 19.3], [0.52, 19.33], [0.55, 19.38], [0.55, 19.8], [0.58, 19.82], [0.62, 19.88], [0.66, 19.9], [0.66, 19.98]], TRIM); strip(q, X0 - 0.12, X1 + 0.12, [[0.66, 19.98], [0.68, 19.98], [0.68, 20.02], [0.0, 20.07]], LEAD); q.text(BLACK, 'VORLAUF HOF', 0, 19.44, 0.32, 0.552, 0.03, 8.4, true);
  const wins = [-SIDE, 0, SIDE], lo = 20.04, h = 1.42; q.wall(WALL, X0, X1, 19.9, 21.9, wins.flatMap((x) => [-1, 1].map((s): Win => ({ x: x + s * 0.47, w: 0.72, lo, hi: lo + h }))), 0, 0.3); wins.forEach((x, k) => { for (const s of [-1, 1]) sash(q, x + s * 0.47, lo, 0.72, h, -0.26, k * 3 + s + 40, { cross: 0.62, one: true }); for (const u of [-0.94, 0, 0.94]) { q.box(WALL, x + u - 0.08, x + u + 0.08, lo, lo + h, 0, 0.07, true); q.box(TRIM, x + u - 0.11, x + u + 0.11, lo + h - 0.1, lo + h, 0, 0.1, true); q.box(TRIM, x + u - 0.1, x + u + 0.1, lo, lo + 0.1, 0, 0.09, true); } hung(q, TRIM, [[0, 0], [0.09, 0.02], [0.11, 0.08], [0, 0.1]], x - 1.05, x + 1.05, lo + h); });
  for (const s of [-1, 1]) for (const [x, e] of [[s * COL, 0.45], [s * OUT, 0.42]]) q.box(WALL, Math.max(X0, x - e), Math.min(X1, x + e), 20.0, 21.55, 0, 0.2, true); { const c = new Part(); crown(c, X0, X1, X0 - 0.12, X1 + 0.12); q.add(c, 0, 0, 0.12); }
};
export const bay = (): Part => {
  const q = new Part(), g = new Part(); lower(g); { const s = new Part(); s.add(g, -X0, 0, 0); settle(s, X1 - X0, [[-0.01, 0, 0, 0, -0.03, -0.1, -0.16, -0.21, -0.27, -0.3], [0.01, 0.02, 0.02, 0.02, 0.01, -0.08, -0.16, -0.25, -0.35, -0.4]]); q.add(s, X0, 0, 0); } upper(q); top(q); return bend(q);
};
