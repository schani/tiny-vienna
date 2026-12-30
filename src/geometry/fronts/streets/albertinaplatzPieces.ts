import type { Pt2 } from '../../../types';
import { bend } from '../../heroes/eastKit';
import { Part, textWidth, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { shield } from '../../landmarks/arkaden/house';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { glazed, high, ledge, type Shop } from './kaerntnerPieces';
import { garland, lying } from './neuerMarktPieces';

/** Things of the houses round Albertinaplatz, drawn in metres of their front: x from its left end, y above the pavement, the wall at z = 0. */

// ---------------------------------------------------------------- Tegetthoffstraße 7, Riunione Adriatica di Sicurtà, 1913

const CREAM: Mat = '#d9d5c9', TRIM: Mat = '#dcd8cd', GREEN: Mat = 'sash#2c4842', PATINA: Mat = 'metal#6fa08f', DEEP: Mat = 'metal#41594f', SHEET: Mat = 'metal#4a4340', PLATE: Mat = '#b9b9b2';

/** two fluted consoles in the shape of an S between the top windows */
function twins(p: Part, x: number, half = 0.31): void {
  const line: Pt2[] = [[0.16, 21.86], [0.22, 22.0], [0.24, 22.4], [0.2, 22.8], [0.22, 23.15], [0.36, 23.5], [0.58, 23.8], [0.7, 24.05], [0.72, 24.3]];
  for (const s of [-1, 1]) stamp(p, 'aplS', x + s * half, 0, 0, (q) => {
    const w = 0.21; q.curve(() => { for (let i = 0; i + 1 < line.length; i++) { const [[a, u], [b, v]] = [line[i], line[i + 1]]; q.quad(TRIM, [-w, u, a], [w, u, a], [w, v, b], [-w, v, b]); } });
    for (let i = 0; i + 1 < line.length; i++) { const [[a, u], [b, v]] = [line[i], line[i + 1]]; q.quad(TRIM, [-w, u, 0], [-w, u, a], [-w, v, b], [-w, v, 0], 0.88); q.quad(TRIM, [w, u, a], [w, u, 0], [w, v, 0], [w, v, b], 0.88); }
    q.detail(0.08, () => { for (const k of [-0.07, 0.07]) for (let i = 1; i + 1 < line.length; i++) { const [[a, u], [b, v]] = [line[i], line[i + 1]]; q.quad('#a8a497', [k - 0.018, u, a + 0.004], [k + 0.018, u, a + 0.004], [k + 0.018, v, b + 0.004], [k - 0.018, v, b + 0.004]); } });
    q.box(TRIM, -w - 0.03, w + 0.03, 24.2, 24.34, 0, 0.78);
  });
}
/** flat strips between the windows of three storeys with small teeth at both ends, ovals and plates under the sills */
function strips(p: Part, axes: number[], x0: number, x1: number, w: number): void {
  const at = [x0, ...axes.flatMap((x) => [x - w / 2 - 0.17, x + w / 2 + 0.17]), x1];
  for (let i = 0; i < at.length; i += 2) { const [a, b] = [at[i], at[i + 1]]; if (b - a < 0.3) continue; p.box(CREAM, a, b, 9.05, 20.62, 0, 0.055); const n = Math.max(2, Math.round((b - a - 0.3) / 0.17)); p.detail(0.08, () => { for (const y of [9.32, 20.12]) for (let k = 0; k < n; k++) { const u = a + 0.2 + ((k + 0.5) * (b - a - 0.4)) / n; p.box(TRIM, u - 0.045, u + 0.045, y, y + 0.16, 0.055, 0.1); } }); }
  for (const x of axes) {
    p.detail(0.1, () => { const o = Array.from({ length: 16 }, (_, k): Pt2 => { const t = (k * Math.PI) / 8; return [x + Math.cos(t) * w * 0.44, 12.42 + Math.sin(t) * 0.4]; }); p.prism(TRIM, o, 0, 0.035); });
    p.box(TRIM, x - w * 0.46, x + w * 0.46, 16.35, 17.2, 0, 0.035); for (const s of [-1, 1]) p.box(TRIM, x + s * w * 0.44 - 0.09, x + s * w * 0.44 + 0.09, 16.95, 17.42, 0, 0.07);
    for (const y of [13.4, 17.6]) p.box(TRIM, x - w / 2 - 0.1, x + w / 2 + 0.1, y - 0.16, y, 0, 0.13, true);
  }
}
/** plaited band under the upper cornice */
function plait(p: Part, x0: number, x1: number, z = 0): void {
  p.box(TRIM, x0, x1, 20.62, 21.2, z, z + 0.07); const n = Math.round((x1 - x0) / 0.4), w = (x1 - x0) / n;
  p.detail(0.08, () => { for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const [a, b] = [x0 + i * w, x0 + (i + 1) * w], [u, v] = s > 0 ? [20.7, 21.06] : [21.06, 20.7]; p.quad('#c3bfb2', [a, u, z + 0.075], [b, v, z + 0.075], [b, v + 0.07, z + 0.075], [a, u + 0.07, z + 0.075]); } });
}
/** child beside a shield */
function putto(p: Part, x: number, y: number, z: number, h: number, s: 1 | -1): void {
  stamp(p, `aplputto${s}`, x, y, z, (q) => {
    const m = TRIM, v = (a: number, b: number, c: number): V3 => [s * a * h, b * h, c * h];
    q.limb(m, v(0.02, 0, 0.08), v(0, 0.24, 0.1), 0.04 * h, 0.06 * h, 6); q.limb(m, v(0, 0.24, 0.1), v(0, 0.47, 0.08), 0.062 * h, 0.085 * h, 6); q.limb(m, v(0.14, 0.02, 0.06), v(0.1, 0.25, 0.12), 0.04 * h, 0.06 * h, 6); q.limb(m, v(0.1, 0.25, 0.12), v(0.05, 0.47, 0.08), 0.062 * h, 0.08 * h, 6);
    q.ball(m, v(0.02, 0.62, 0.08), [0.12 * h, 0.18 * h, 0.1 * h], 8); q.ball(m, v(0.0, 0.9, 0.1), 0.095 * h, 8); q.limb(m, v(-0.08, 0.74, 0.1), v(-0.22, 0.84, 0.12), 0.045 * h, 0.03 * h, 5); q.limb(m, v(0.12, 0.72, 0.08), v(0.18, 0.5, 0.12), 0.045 * h, 0.03 * h, 5); q.limb(m, v(0.16, 0.5, 0.08), v(0.12, 0.05, 0.03), 0.05 * h, 0.03 * h, 5);
  });
}
/** bay without windows beside a corner: shield above, a field with a dotted edge, below a tablet under a round hood and a door */
export function blind(p: Part, x: number, w: number, lines: string[]): void {
  const [a, b] = [x - w / 2, x + w / 2], m = TRIM; p.box(m, a, b, 9.05, 20.62, 0, 0.055); p.box(CREAM, a + 0.2, b - 0.2, 9.6, 20.2, 0.055, 0.075);
  p.detail(0.08, () => { for (let y = 9.6; y < 20.2; y += 0.26) for (const u of [a + 0.13, b - 0.13]) p.box(m, u - 0.05, u + 0.05, y, y + 0.13, 0.055, 0.1); for (let u = a + 0.25; u < b - 0.2; u += 0.26) p.box(m, u - 0.06, u + 0.06, 20.25, 20.36, 0.055, 0.1); });
  shield(p, m, x, 22.95, 0.1, 0.95, 1.3); p.arc('metal#a98d4a', x, 22.98, 0.17, 0.27, 0.16, 0.2, 0, Math.PI * 2, 14); p.arc('metal#a98d4a', x, 22.98, 0, 0.09, 0.16, 0.2, 0, Math.PI * 2, 10); for (const s of [-1, 1] as const) putto(p, x + s * 0.72, 21.86, 0.04, 1.85, s); garland(p, m, x - 0.6, x + 0.6, 23.95, 0.12, 0.2, 0.08);
  // tablet with its hood
  p.box(m, a + 0.1, b - 0.1, 4.75, 8.5, 0, 0.1); p.box('#e4e2da', a + 0.38, b - 0.38, 5.25, 7.95, 0.1, 0.16); for (const u of [a + 0.5, b - 0.5]) for (const y of [5.4, 7.8]) p.ball('metal#8a8577', [u, y, 0.17], 0.05, 6);
  const step = 2.1 / Math.max(3, lines.length), h = Math.min(0.36, ...lines.map((s) => (w - 0.95) / textWidth(s, 1, 6.6)), step * 0.62); lines.forEach((s, i) => p.text('#4a463f', s, x, 7.4 - i * step - h * 0.4, h, 0.165, 0, 6.6, true));
  p.hood(m, x, w / 2 - 0.05, 8.5, 0, 2, 0.5, 0.62); ledge(p, m, a + 0.3, b - 0.3, 0.05, [[0, 4.72], [0.16, 4.8], [0.16, 4.92], [0, 4.98]]);
  // door between stone jambs
  p.box(m, a, a + 0.62, -0.5, 4.7, 0, 0.1); p.box(m, b - 0.62, b, -0.5, 4.7, 0, 0.1); p.box(m, a + 0.62, b - 0.62, 3.45, 4.7, 0, 0.1); p.box('metal#8d6f45', a + 0.62, b - 0.62, -0.5, 3.45, -0.32, -0.26);
  for (const [u, s] of [[a + 0.62, 1], [b - 0.62, -1]]) p.quad(m, ...((s > 0 ? [[u, -0.5, 0.1], [u, -0.5, -0.3], [u, 3.45, -0.3], [u, 3.45, 0.1]] : [[u, -0.5, -0.3], [u, -0.5, 0.1], [u, 3.45, 0.1], [u, 3.45, -0.3]]) as [V3, V3, V3, V3]), 0.8); p.quad(m, [a + 0.62, 3.45, -0.3], [b - 0.62, 3.45, -0.3], [b - 0.62, 3.45, 0.1], [a + 0.62, 3.45, 0.1], 0.7);
  p.pane({ x, w: w - 1.5, lo: 0.9, hi: 3.3 }, -0.25, 'metal#6d5535', 2, 1, 0.09, '#2e2a26');
}
/** parapet with balusters between piers; `solid`: stretches without */
function parapet(p: Part, x0: number, x1: number, piers: number[]): void {
  const m = TRIM, z = -0.12, b = -0.5; p.box(m, x0, x1, 25.55, 26.42, b, z, true); p.box(m, x0, x1, 27.4, 27.72, b - 0.05, z + 0.08, true);
  piers.forEach((x, i) => { p.box(m, Math.max(x0, x - 0.3), Math.min(x1, x + 0.3), 26.42, 27.4, b, z + 0.03, true); if (i) { const [u, v] = [piers[i - 1] + 0.3, x - 0.3], n = Math.round((v - u) / 0.36); for (let k = 0; k < n; k++) { const c = u + ((k + 0.5) * (v - u)) / n; p.detail(0.16, () => p.lathe(m, [[0.1, 26.42], [0.07, 26.55], [0.13, 26.82], [0.06, 27.22], [0.1, 27.4]], c, (z + b) / 2, 6)); } } });
}
/** roof of brown sheet with standing seams behind it, a row of flat panes low down */
function sheets(p: Part, x0: number, x1: number, hip0: number, hip1: number, panes: number[]): void {
  const [y0, z0, y1, z1, y2, z2] = [26.9, -0.55, 31.1, -3.4, 32.2, -4.5], cut = (t: number): Pt2 => [x0 + hip0 * t, x1 - hip1 * t], [a, b] = cut(1), [c, d] = cut(1.35);
  p.quad(SHEET, [x0, y0, z0], [x1, y0, z0], [b, y1, z1], [a, y1, z1]); p.box(SHEET, a - 0.05, b + 0.05, y1 - 0.1, y1 + 0.12, z1 - 0.1, z1 + 0.14, true); p.quad('metal#3a3533', [a, y1, z1], [b, y1, z1], [d, y2, z2], [c, y2, z2]);
  p.detail(0.09, () => { const n = Math.round((b - a) / 0.62); for (let i = 1; i < n; i++) { const x = a + (i * (b - a)) / n; p.quad('metal#5b5350', [x - 0.02, y0 + 0.4, z0 - 0.2], [x + 0.02, y0 + 0.4, z0 - 0.2], [x + 0.02, y1, z1 + 0.05], [x - 0.02, y1, z1 + 0.05]); } });
  for (const x of panes) for (const u of [-0.75, 0.75]) { const at = (y: number): number => z0 + ((z1 - z0) * (y - y0)) / (y1 - y0) + 0.05; p.quad('glass#6f8790', [x + u - 0.66, 28.0, at(28.0)], [x + u + 0.66, 28.0, at(28.0)], [x + u + 0.66, 28.7, at(28.7)], [x + u - 0.66, 28.7, at(28.7)]); }
}
export function side7(p: Part, L: number, axes: number[], from: number, to: number, w = 1.33): void {
  strips(p, axes, from, to, w); plait(p, 0, L); const step = axes[1] - axes[0]; axes.forEach((x, i) => { if (i) twins(p, x - step / 2); }); if (from < 1) twins(p, Math.max(0.55, axes[0] - step / 2)); else twins(p, axes[0] - step / 2 + 0.1, 0.24); twins(p, Math.min(L - 0.55, axes[axes.length - 1] + step / 2));
  p.detail(0.08, () => { for (let x = 0.15; x < L; x += 0.3) p.box(TRIM, x - 0.08, x + 0.08, 21.3, 21.46, 0, 0.14); });
}
/** shop fronts between piers of the same stone: from, to, shop, colour and lettering of the board over it */
export interface Front7 { a: number; b: number; shop: Shop; board: Mat; ink?: Mat; s?: string; panes?: number; door?: number }
export function shops7(p: Part, L: number, list: Front7[]): void {
  let x = 0; for (const o of [...list, { a: L, b: L } as Front7]) {
    if (o.a - x > 0.02) { p.box(CREAM, x, o.a, -0.5, 4.7, 0, 0.08); if (o.a - x > 0.4) p.box(TRIM, x, o.a, -0.5, 0.45, 0, 0.13); } x = o.b; if (o.b <= o.a) continue;
    const { a, b, shop, board } = o, bar: Mat = 'metal#2b2d2c', n = o.panes ?? Math.max(2, Math.round((b - a) / 1.7));
    p.box(board, a, b, 3.55, 4.6, -0.12, 0.1); p.box('#cfcbbf', a, b, 4.6, 4.7, 0, 0.08); glazed(p, shop, a, b, 0.05, 3.55, -0.1, bar, n, [o.door ?? Math.floor(n / 2)], 0.06); for (const u of [a, b]) p.box(bar, u === a ? a : b - 0.05, u === a ? a + 0.05 : b, -0.5, 3.55, -0.12, 0.05);
    if (o.s) p.text(o.ink ?? '#ece7da', o.s, (a + b) / 2, 3.85, Math.min(0.42, ((b - a) * 0.86) / textWidth(o.s, 1, 6.6)), 0.105, 0.015, 6.6, true);
  }
}
/** chamfer between the two streets, with one window and the year; a figure lies on it */
export function chamfer7(p: Part, L: number): void {
  strips(p, [L / 2], 0.05, L - 0.05, 1.35); plait(p, 0, L); for (const x of [0.5, L - 0.5]) twins(p, x, 0.22); shops7(p, L, [{ a: 0.7, b: L - 0.7, shop: { kind: 'bank', from: 0, width: 4, seed: 0.6 }, board: '#7d2622', panes: 2, door: 0 }]);
  const m = TRIM; p.box(m, -0.35, L + 0.35, 25.55, 28.3, -1.3, -0.1, true); p.box(m, -0.45, L + 0.45, 28.3, 28.52, -1.4, 0, true); p.box(PLATE, L / 2 - 0.85, L / 2 + 0.85, 26.5, 27.8, -0.1, -0.05); p.text('#7f7869', 'ERBAUT', L / 2, 27.25, 0.3, -0.045, 0, 6.8, true); p.text('#7f7869', 'MCMXIII', L / 2, 26.75, 0.3, -0.045, 0, 6.8, true);
  lying(p, PATINA, L / 2, 28.5, -0.6, 3.3, 1, false); scroll(p, L / 2 + 1.35, 28.5, -0.75, 1);
}
/** horn rolled up at its end, fruit in its mouth */
function scroll(p: Part, x: number, y: number, z: number, s: 1 | -1): void {
  stamp(p, `aplhorn${s}`, x, y, z, (q) => { q.arc(PATINA, 0, 0.62, 0.42, 0.62, -0.4, 0.3, 0, Math.PI * 2, 16); q.arc(DEEP, 0, 0.62, 0.0, 0.42, -0.36, 0.2, 0, Math.PI * 2, 14); q.arc(PATINA, 0, 0.62, 0.14, 0.26, -0.3, 0.3, 0, Math.PI * 2, 12); for (let k = 0; k < 6; k++) q.limb(PATINA, [-s * (0.4 + k * 0.28), 0.95 - k * 0.09, -0.05], [-s * (0.68 + k * 0.28), 0.86 - k * 0.09, -0.05], 0.3 - k * 0.02, 0.28 - k * 0.02, 7); for (let k = 0; k < 8; k++) q.ball(PATINA, [-s * (2.05 + (k % 3) * 0.13), 0.35 + (k % 4) * 0.13, 0.12 - (k % 2) * 0.2], 0.13, 6); });
}

/** the round corner: r and centre from the outline, angles from the middle of the corner */
const R7 = 6.27, CX = 6.0, CZ = -1.83, END7 = 1.274;
/** height of the parapet with the name, along the round front: high in the middle, down in a hollow curve on both sides */
const crest7 = (x: number): number => { const u = Math.abs(x); if (u < 2.75) return 29.75; if (u > 4.85) return 27.72; const t = (u - 2.75) / 2.1; return 27.72 + 2.03 * (1 - Math.sin(t * Math.PI * 0.5)); };
export function corner7(p: Part): void {
  const f = new Part(), h = R7 * END7, W = [-3.05, 0, 3.05], w = 1.5, floors: Pt2[] = [[5.4, 7.3], [9.12, 11.55], [13.4, 15.8], [17.6, 19.75], [21.85, 23.7]], wins = floors.flatMap(([lo, hi]) => W.map((x): Win => ({ x, w, lo, hi })));
  high(f, CREAM, -h, h, 4.6, 25.6, wins, 0.3); for (const o of wins) f.casement(o, -0.24, GREEN, 1); f.courses(CREAM, -4.6, 4.6, 4.8, 8.2, 0, 0.025, 0.55, wins.filter((o) => o.lo < 6));
  strips(f, W, -4.62, 4.62, w); plait(f, -h, h); for (const x of [-4.5, -1.52, 1.52, 4.5]) twins(f, x); for (const s of [-1, 1]) blind(f, s * 6.25, 2.6, s < 0 ? ['RIUNIONE', 'ADRIATICA', 'DI SICURTA'] : ['INTERNATIONALE', 'UNFALL UND', 'SCHADENS', 'VERSICHERUNGS', 'GESELLSCHAFT']);
  for (const s of [-1, 1]) { twins(f, s * 7.75, 0.18); f.box(CREAM, s < 0 ? -h : 7.53, s < 0 ? -7.53 : h, -0.5, 4.7, -0.3, 0.06); }
  f.detail(0.08, () => { for (let x = -h + 0.1; x < h; x += 0.3) f.box(TRIM, x - 0.08, x + 0.08, 21.3, 21.46, 0, 0.14); }); for (let x = -h + 0.3; x < h; x += 0.6) f.box(TRIM, x - 0.17, x + 0.17, 24.42, 24.78, 0, 0.62);
  // entrance of the tourist office: glass between posts, letters that stand on the band
  f.box(CREAM, -4.95, 4.95, 3.3, 4.65, -0.1, 0.02); const info: Shop = { kind: 'gift', from: -4.4, width: 8.8, seed: 0.44 }; for (const [a, b, door] of [[-4.55, -1.75, 0], [-1.55, 1.55, 1], [1.75, 4.55, 0]]) glazed(f, info, a, b, 0.05, 3.3, -0.3, 'metal#54554f', 3, door ? [0, 1, 2] : [], 0.06);
  for (const x of [-4.75, -1.65, 1.65, 4.75]) f.box(CREAM, x - 0.2, x + 0.2, -0.5, 3.3, -0.35, 0.02); f.text('metal#b08a3a', 'TOURIST-INFO', 0, 3.62, 0.72, 0.1, 0.09, 6.4);
  // parapet with the name
  const g = new Part(), n = 44; for (let i = 0; i < n; i++) { const [a, b] = [-h + (2 * h * i) / n, -h + (2 * h * (i + 1)) / n], [u, v] = [crest7(a), crest7(b)]; g.quad(TRIM, [a, 25.55, 0], [b, 25.55, 0], [b, v, 0], [a, u, 0]); g.quad(TRIM, [a, u - 0.3, 0.14], [b, v - 0.3, 0.14], [b, v, 0.14], [a, u, 0.14]); g.quad(TRIM, [a, u, 0.14], [b, v, 0.14], [b, v, -0.7], [a, u, -0.7]); g.quad(TRIM, [b, v - 0.3, 0], [b, v - 0.3, 0.14], [a, u - 0.3, 0.14], [a, u - 0.3, 0], 0.7); g.quad(TRIM, [b, 25.55, -0.7], [a, 25.55, -0.7], [a, u, -0.7], [b, v, -0.7]); if (Math.max(Math.abs(a), Math.abs(b)) < 4.9) g.quad(PLATE, [a, 26.35, 0.03], [b, 26.35, 0.03], [b, v - 0.62, 0.03], [a, u - 0.62, 0.03]); }
  g.text('#7f7869', 'KAIS. KÖN. PRIV.', 0, 28.15, 0.5, 0.04, 0, 6.6, true); const words: Array<[string, number]> = [['RIUNIONE', 1], ['ADRIATICA', 1], ['DI', 0.42], ['SICURTÀ', 1]], gap = 0.24, u = (8.5 - 3 * gap) / words.reduce((v, [s, k]) => v + textWidth(s, k, 6), 0); let at = -4.25;
  for (const [s, k] of words) { const l = textWidth(s, k * u, 6); g.text('#7f7869', s, at + l / 2, 26.85, k * u, 0.04, 0, 6, true); at += l + gap; }
  bend(p, f, CX, CZ, R7, 0, 0.9); bend(p, g, CX, CZ, R7 - 0.32, 0, 0.9);
  // mouldings round the corner
  const ring = (o: Pt2[], m: Mat = TRIM): void => p.curve(() => p.lathe(m, o.map(([d, y]): Pt2 => [R7 + d, y]), CX, CZ, 26, -END7, END7));
  ring([[0, 4.62], [0.08, 4.68], [0.1, 5.1], [0.18, 5.2], [0.18, 5.32], [0, 5.36]]); ring([[0, 8.1], [0.08, 8.15], [0.1, 8.55], [0.3, 8.72], [0.36, 8.9], [0.36, 9.02], [0, 9.08]]); ring([[0, 21.12], [0.16, 21.2], [0.18, 21.46], [0.34, 21.56], [0.38, 21.74], [0, 21.86]]);
  ring([[0, 24.1], [0.1, 24.16], [0.12, 24.42], [0.16, 24.78], [0.8, 24.86], [0.84, 25.12], [0.96, 25.3], [1.04, 25.5]]); ring([[1.04, 25.48], [1.1, 25.52], [1.1, 25.58], [-0.4, 25.86]], SHEET);
  figures7(p); dome7(p);
}
/** two men on their knees carry the globe, a woman lies on either side */
function figures7(p: Part): void {
  const m = PATINA, y = 29.75, z = CZ + 4.55;
  for (const s of [-1, 1]) {
    const v = (a: number, b: number, c: number): V3 => [CX + s * a, y + b, z + c];
    p.limb(m, v(0.95, 0.62, -0.2), v(1.0, 1.3, -0.25), 0.36, 0.3, 9); p.limb(m, v(1.0, 1.3, -0.25), v(1.05, 2.0, -0.05), 0.32, 0.44, 9); p.ball(m, v(1.06, 2.12, -0.05), [0.52, 0.28, 0.32], 9); p.limb(m, v(1.05, 2.2, 0), v(1.02, 2.5, 0.12), 0.15, 0.14, 7); p.ball(m, v(1.02, 2.72, 0.16), [0.21, 0.27, 0.23], 9); for (let k = 0; k < 6; k++) p.ball(m, v(0.88 + (k % 3) * 0.14, 2.86 + (k % 2) * 0.07, 0.06 + (k % 3) * 0.06), 0.11, 6);
    p.limb(m, v(1.1, 0.7, 0), v(1.62, 1.22, 0.72), 0.33, 0.23, 8); p.ball(m, v(1.62, 1.24, 0.72), 0.23, 7); p.limb(m, v(1.62, 1.2, 0.72), v(1.92, 0.12, 0.62), 0.22, 0.12, 8); p.limb(m, v(1.9, 0.08, 0.6), v(2.08, 0.05, 0.92), 0.11, 0.08, 6);
    p.limb(m, v(0.8, 0.66, 0), v(0.55, 0.95, 0.85), 0.33, 0.22, 8); p.ball(m, v(0.55, 0.96, 0.86), 0.22, 7); p.limb(m, v(0.55, 0.92, 0.86), v(0.62, 0.1, 0.5), 0.2, 0.12, 8);
    // one arm under the globe, the other over the head
    p.limb(m, v(0.66, 2.1, 0.1), v(0.42, 1.72, 0.62), 0.16, 0.13, 7); p.limb(m, v(0.42, 1.72, 0.62), v(0.6, 2.62, 0.95), 0.13, 0.09, 7); p.ball(m, v(0.6, 2.72, 0.95), [0.12, 0.17, 0.08], 6); p.limb(m, v(1.48, 2.15, -0.05), v(1.72, 2.72, 0.1), 0.17, 0.13, 7); p.limb(m, v(1.72, 2.72, 0.1), v(1.1, 3.05, 0.1), 0.13, 0.09, 7);
    for (let k = 0; k < 5; k++) p.limb(m, v(1.2 + k * 0.1, 2.0 - k * 0.12, -0.35), v(1.45 + k * 0.05, 0.3 + k * 0.1, -0.45), 0.13, 0.09, 5);
    const g = new Part(); lying(g, m, 0, 0, 0, 3.4, s < 0 ? -1 : 1, false); scroll(g, s * 1.75, -0.05, -0.2, s < 0 ? -1 : 1); const a = s * 0.7, r = R7 - 0.75; p.add(g, CX + Math.sin(a) * r, 27.95, CZ + Math.cos(a) * r, a);
  }
  garland(p, m, CX - 1.0, CX + 1.0, y + 1.05, z + 0.95, 0.42, 0.19);
  // globe of small panes, the name around it
  const c: V3 = [CX, y + 3.75, z - 0.25], r = 1.42, gold: Mat = 'metal#8f7f5c'; p.ball('metal#aaa79f', c, r, 20);
  p.detail(0.1, () => { for (let k = -5; k < 6; k++) { const t = (k * Math.PI) / 13, q = Math.cos(t) * r + 0.012, v = c[1] + Math.sin(t) * r; p.lathe(gold, [[q, v - 0.016], [q + 0.008, v], [q, v + 0.016]], c[0], c[2], 20, -1.7, 1.7); } for (let k = -6; k < 7; k++) { const a = k * 0.25; for (let i = -5; i < 5; i++) { const [t, u] = [(i * Math.PI) / 13, ((i + 1) * Math.PI) / 13], e = (b: number): V3 => [c[0] + Math.sin(a) * Math.cos(b) * (r + 0.012), c[1] + Math.sin(b) * (r + 0.012), c[2] + Math.cos(a) * Math.cos(b) * (r + 0.012)]; p.limb(gold, e(t), e(u), 0.014, 0.014, 4); } } });
  const t = new Part(); t.text('#b1282c', 'GENERALI', 0, 0, 0.56, 0, 0.12, 6.0, true); t.text('#e2dfd7', 'GENERALI', 0, 0.03, 0.52, 0.12, 0.03, 6.46, true); bend(p, t, c[0], c[2], r + 0.1, 0, 0.5);
}
/** drum with round windows and bell-shaped roof of copper, a vase on top */
function dome7(p: Part): void {
  const x = CX, z = CZ - 1.15, seg = 30, turn = (o: Pt2[], m: Mat, y = 0): void => p.curve(() => p.lathe(m, o.map(([r, h]): Pt2 => [r, h + y]), x, z, seg));
  turn([[5.0, 27.6], [4.75, 29.4], [4.55, 30.6], [4.42, 31.55]], SHEET);
  turn([[4.42, 31.5], [4.55, 31.6], [4.6, 31.95], [4.42, 32.1], [4.2, 32.3], [4.12, 32.45]], PATINA); turn([[4.1, 32.45], [4.02, 32.5], [4.02, 33.25], [4.16, 33.32], [4.16, 33.5], [3.86, 33.6], [3.72, 33.7], [3.72, 35.0]], PATINA); turn([[3.72, 34.95], [3.9, 35.02], [3.9, 35.25], [4.3, 35.42], [4.4, 35.7], [4.56, 35.78], [4.56, 36.0], [3.95, 36.2]], DEEP);
  const bell: Pt2[] = [[3.98, 36.12], [3.95, 36.5], [3.86, 36.9], [3.66, 37.4], [3.3, 37.95], [2.8, 38.35], [2.2, 38.65]]; turn(bell, PATINA); turn([[2.1, 38.6], [2.3, 38.75], [2.32, 38.95], [2.08, 39.15], [1.84, 39.25], [1.74, 39.4], [1.62, 39.9], [1.36, 40.3], [0.95, 40.68], [0.4, 40.95], [0.24, 41.05], [0.22, 41.2], [0.38, 41.3], [0.2, 41.4], [0.18, 41.5], [0.42, 41.6], [0.46, 42.0], [0.5, 42.15], [0.3, 42.22], [0.2, 42.4], [0.04, 42.6]], PATINA);
  // laurel round the neck, seams on the bell
  p.detail(0.1, () => { for (let k = 0; k < 40; k++) { const a = (k * Math.PI * 2) / 40; p.ball(PATINA, [x + Math.sin(a) * 2.24, 38.86, z + Math.cos(a) * 2.24], [0.19, 0.17, 0.19], 5); } for (let k = 0; k < 28; k++) { const a = (k * Math.PI * 2) / 28; for (let i = 0; i + 1 < bell.length; i++) { const e = ([r, y]: Pt2): V3 => [x + Math.sin(a) * (r + 0.01), y, z + Math.cos(a) * (r + 0.01)]; p.limb('metal#5d8b7b', e(bell[i]), e(bell[i + 1]), 0.02, 0.02, 3); } } for (let k = 0; k < 84; k++) { const a = (k * Math.PI) / 42, s = Math.sin(a), c = Math.cos(a); p.limb(PATINA, [x + s * 4.05, 32.55, z + c * 4.05], [x + s * 4.05, 33.2, z + c * 4.05], 0.055, 0.055, 4); } });
  for (let k = 0; k < 4; k++) {
    // fluted piers with a rib and a ball over them, between them round windows under garlands
    const a = Math.PI / 4 + (k * Math.PI) / 2, g = new Part(); g.box(PATINA, -0.72, 0.72, 33.6, 35.1, 3.5, 3.98); for (let i = 0; i < 5; i++) g.box(DEEP, -0.52 + i * 0.26 - 0.05, -0.52 + i * 0.26 + 0.05, 33.9, 34.85, 3.98, 3.99); g.box(PATINA, -0.82, 0.82, 32.0, 33.6, 3.7, 4.22); g.box(DEEP, -0.85, 0.85, 35.0, 36.02, 3.7, 4.68); g.ball(PATINA, [0, 36.42, 4.05], 0.34, 10);
    for (let i = 0; i + 1 < bell.length; i++) { const [[r, y], [q, v]] = [bell[i], bell[i + 1]]; g.quad(PATINA, [-0.3, y, r + 0.08], [0.3, y, r + 0.08], [0.24, v, q + 0.08], [-0.24, v, q + 0.08]); for (const s of [-1, 1]) g.quad(PATINA, ...((s > 0 ? [[0.3, y, r + 0.08], [0.3, y, r - 0.1], [0.24, v, q - 0.1], [0.24, v, q + 0.08]] : [[-0.3, y, r - 0.1], [-0.3, y, r + 0.08], [-0.24, v, q + 0.08], [-0.24, v, q - 0.1]]) as [V3, V3, V3, V3])); }
    p.add(g, x, 0, z, a); const o = new Part(); o.arc(PATINA, 0, 34.35, 0.46, 0.66, 3.6, 3.92, 0, Math.PI * 2, 18); o.arc('glass#2c3a3c', 0, 34.35, 0, 0.46, 3.6, 3.76, 0, Math.PI * 2, 16); for (const s of [-1, 1]) { garland(o, PATINA, Math.min(s * 0.1, s * 1.25), Math.max(s * 0.1, s * 1.25), 35.0, 3.86, 0.14, 0.13); o.detail(0.1, () => { for (let i = 0; i < 6; i++) o.ball(PATINA, [s * 1.2 + (i % 2) * 0.05, 34.85 - i * 0.14, 3.76 - 0.02 * i], 0.14, 6); }); } p.add(o, x, 0, z, a + Math.PI / 4);
  }
}
export { parapet as parapet7, sheets as sheets7 };
