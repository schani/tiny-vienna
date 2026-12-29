import type { Pt2 } from '../../../types';
import type { Mat, Part, Win } from '../../heroes/iconicKit';
import { bend } from '../../heroes/eastKit';
import { carve, cartouche } from '../../heroes/hofburgOrnament';
import { spiral, strip } from '../../heroes/palaceKit';
import { mask } from '../../heroes/ringOrnament';
import { stamp } from '../palais-ephrussi/kit';
import { Part as P } from '../../heroes/iconicKit';

/** Members shared by the turn-of-the-century corner houses on the Stubenring. */

const SASH = '#eceae3';
/** window with a transom and two casements */
export function sash(p: Part, w: Win, z = -0.22, m: Mat = SASH, cols = 2): void {
  p.pane(w, z, m, cols, 0, 0.075);
  if (!w.arch) { const y = w.lo + (w.hi - w.lo) * 0.7; p.box(m, w.x - w.w / 2, w.x + w.w / 2, y - 0.05, y + 0.05, z, z + 0.08); }
}
/** sill on two small blocks with a panel under it */
export function sillOf(p: Part, m: Mat, x: number, w: number, y: number, apron = 0): void {
  p.box(m, x - w / 2 - 0.18, x + w / 2 + 0.18, y - 0.12, y, 0, 0.2);
  if (!apron) return;
  p.box(m, x - w / 2 - 0.1, x + w / 2 + 0.1, y - 0.12 - apron, y - 0.12, 0, 0.06);
  p.detail(0.05, () => { const n = Math.max(2, Math.round(w / 0.3)); for (let i = 0; i < n; i++) p.arc(m, x - w / 2 + ((i + 0.5) * w) / n, y - 0.12 - apron / 2, 0.03, 0.09, 0.06, 0.1, 0, Math.PI * 2, 8); });
}
/** hood over a window on two scrolls, a shield between: kind 1 gable, 2 round */
export function crowned(p: Part, m: Mat, x: number, half: number, y: number, kind: 1 | 2, o: { face?: boolean; rise?: number; d?: number } = {}): void {
  const { face = false, rise = kind === 1 ? 0.62 : 0.42, d = 0.42 } = o;
  stamp(p, `crowned${m}${half}${kind}${face}${rise}${d}`, x, y, 0, (q) => {
    if (kind === 1) {
      const t = 0.17; const e = half + 0.16;
      for (const s of [-1, 1]) {
        const [a, b]: Pt2[] = [[s * e, 0], [0, rise]];
        const o1: Pt2[] = s < 0 ? [a, b, [b[0], b[1] + t], [a[0], a[1] + t]] : [b, a, [a[0], a[1] + t], [b[0], b[1] + t]];
        q.prism(m, o1, 0, d); q.box(m, s > 0 ? half - 0.25 : -e, s > 0 ? e : -half + 0.25, -0.1, 0.06, 0, d * 0.9);
      }
      q.tri(m, [-half, 0, 0.05], [half, 0, 0.05], [0, rise, 0.05]);
    } else {
      const n = 12; const at = (i: number): Pt2 => { const u = -1 + (2 * i) / n; return [u * half, rise * Math.sqrt(Math.max(0, 1 - u * u * 0.96))]; };
      for (let i = 0; i < n; i++) { const [a, b] = [at(i), at(i + 1)]; const t = 0.15; q.quad(m, [a[0], a[1], d], [b[0], b[1], d], [b[0], b[1] + t, d], [a[0], a[1] + t, d]); q.quad(m, [a[0], a[1] + t, d], [b[0], b[1] + t, d], [b[0], b[1] + t + 0.04, 0], [a[0], a[1] + t + 0.04, 0]); q.quad(m, [a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], d], [a[0], a[1], d], 0.8); }
      for (const s of [-1, 1]) q.box(m, s > 0 ? half - 0.05 : -half - 0.22, s > 0 ? half + 0.22 : -half + 0.05, 0, 0.18, 0, d);
    }
    q.detail(0.06, () => {
      for (const s of [-1, 1]) { const u = spiral(s * (half - 0.08), -0.22, 0.12, 0.25, s * 1.3, 12); strip(q, m, u, u.map(() => 0.05), 0.02, 0.14); q.box(m, s * (half - 0.08) - 0.08, s * (half - 0.08) + 0.08, -0.75, -0.3, 0, 0.09); }
      if (face) mask(q, m, 0, rise * 0.3, 0.12, 0.5); else carve(q, m, cartouche(0, rise * 0.25, 0.08, half * 0.72, 0.42), 1);
    });
  });
}
/** drop of husks from a knob */
export const drop = (p: Part, m: Mat, x: number, y: number, h: number, w = 0.2, z = 0): void => stamp(p, `drop${m}${h}${w}`, x, y, z, (q) => q.detail(0.05, () => { q.ball(m, [0, 0, 0.06], [w * 0.7, w * 0.6, 0.08], 6); const n = Math.max(2, Math.round(h / 0.17)); for (let i = 0; i < n; i++) { const k = 1 - 0.6 * (i / n); q.ball(m, [0, -0.12 - (i * h) / n, 0.04], [w * 0.5 * k, (h / n) * 0.62, 0.06], 4); } }));
/** shield hung between two windows */
export const badge = (p: Part, m: Mat, x: number, y: number, w = 0.6, h = 0.75): void => stamp(p, `badge${m}${w}${h}`, x, y, 0, (q) => q.detail(0.06, () => { q.ball(m, [0, 0, 0.02], [w * 0.36, h * 0.38, 0.09], 8); for (const s of [-1, 1]) { const u = spiral(s * w * 0.32, h * 0.34, w * 0.18, s > 0 ? 0.5 : 0, s * 1.2, 10); strip(q, m, u, u.map(() => 0.06), 0, 0.09); const v = spiral(s * w * 0.26, -h * 0.36, w * 0.14, s > 0 ? 0.5 : 0, -s * 1.1, 10); strip(q, m, v, v.map(() => 0.05), 0, 0.08); } q.box(m, -0.05, 0.05, -h * 0.75, -h * 0.35, 0, 0.05); }));
/** joints of the banded storeys as shadow lines, left out before openings */
export function grooves(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, h: number, wins: Win[], pad = 0.16, z = 0.004): void {
  const n = Math.round((y1 - y0) / h);
  for (let i = 0; i <= n; i++) {
    const y = y0 + (i * (y1 - y0)) / n; let x = x0;
    for (const w of [...wins].filter((v) => v.lo - 0.1 < y && v.hi + 0.1 > y).sort((a, b) => a.x - b.x)) { if (w.x - w.w / 2 - pad > x) p.flat(m, x, w.x - w.w / 2 - pad, y - 0.025, y + 0.025, z); x = w.x + w.w / 2 + pad; }
    if (x < x1) p.flat(m, x, x1, y - 0.025, y + 0.025, z);
  }
}
/** big scrolled console under a balcony */
export const console_ = (p: Part, m: Mat, x: number, y0: number, y1: number, d: number, w = 0.36): void => stamp(p, `cons${m}${(y1 - y0).toFixed(2)}${d}${w}`, x, y0, 0, (q) => {
  const h = y1 - y0; const line = Array.from({ length: 13 }, (_, i): Pt2 => { const t = i / 12; return [d * (0.12 + 0.88 * t ** 2.2), h * t]; });
  for (let i = 0; i < 12; i++) { const [a, b] = [line[i], line[i + 1]]; q.quad(m, [-w / 2, a[1], a[0]], [w / 2, a[1], a[0]], [w / 2, b[1], b[0]], [-w / 2, b[1], b[0]]); for (const s of [-1, 1]) { const u = (s * w) / 2; const o: Array<[number, number, number]> = [[u, a[1], 0], [u, a[1], a[0]], [u, b[1], b[0]], [u, b[1], 0]]; if (s < 0) q.quad(m, o[0], o[1], o[2], o[3], 0.85); else q.quad(m, o[1], o[0], o[3], o[2], 0.85); } }
  q.box(m, -w / 2 - 0.05, w / 2 + 0.05, h - 0.12, h, 0, d + 0.05); q.detail(0.06, () => { q.limb(m, [-w / 2 - 0.02, h * 0.82, d * 0.72], [w / 2 + 0.02, h * 0.82, d * 0.72], 0.11, 0.11, 8); q.limb(m, [-w / 2 - 0.02, h * 0.08, d * 0.12], [w / 2 + 0.02, h * 0.08, d * 0.12], 0.08, 0.08, 8); for (let k = 0; k < 3; k++) q.box(m, -w * 0.36 + k * w * 0.28, -w * 0.2 + k * w * 0.28, -0.3, 0, 0, 0.08); });
});
/** round corner: draws on a flat strip whose middle is x = 0 and wraps it about c; a: angle from south to east */
export function rounded(p: Part, c: Pt2, r: number, a: number, draw: (q: Part, half: number) => void, step = 0.45): void {
  const q = new P(); const half = (r * Math.PI) / 4; draw(q, half); bend(p, q, c[0], c[1], r, a, step);
}
/** handwriting in tubes: strokes in units of the letter height, laid from x0 */
export function script(p: Part, m: Mat, strokes: Pt2[][], x0: number, y0: number, h: number, z: number, t = 0.05): void {
  for (const s of strokes) for (let i = 0; i + 1 < s.length; i++) p.limb(m, [x0 + s[i][0] * h, y0 + s[i][1] * h, z], [x0 + s[i + 1][0] * h, y0 + s[i + 1][1] * h, z], t, t, 5);
}
/** iron rail with a row of rings and scrolls between two posts */
export function ringRail(p: Part, m: Mat, x0: number, x1: number, y: number, h: number, z: number): void {
  p.box(m, x0, x1, y + h - 0.05, y + h, z - 0.03, z + 0.03, true); p.box(m, x0, x1, y + 0.05, y + 0.09, z - 0.02, z + 0.02, true);
  p.detail(0.04, () => { const n = Math.max(1, Math.round((x1 - x0) / 0.42)); const w = (x1 - x0) / n; for (let i = 0; i < n; i++) stamp(p, `rr${m}${w.toFixed(2)}${h}${i % 2}`, x0 + (i + 0.5) * w, y, z, (q) => { const s = i % 2 ? 1 : -1; const a = spiral(0, h * 0.58, h * 0.27, s > 0 ? 0 : 0.5, s * 1.6, 11); strip(q, m, a, a.map(() => 0.03), -0.012, 0.024); const b = spiral(-s * w * 0.2, h * 0.24, h * 0.13, s > 0 ? 0.5 : 0, -s * 1.3, 7); strip(q, m, b, b.map(() => 0.025), -0.012, 0.024); q.box(m, -w / 2 - 0.01, -w / 2 + 0.01, 0.05, h, -0.01, 0.01, true); }); });
}
