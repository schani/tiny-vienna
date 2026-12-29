import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';

/** Domes and crestings over the corners of the arcade houses. */

/** `r` half breadth over the corners, `base` where the drum starts, `foot` of the curved roof, `rise` its height; `eyes` round windows in it */
export interface Cupola { skin: Mat; rib: Mat; body?: Mat; r?: number; base?: number; foot?: number; rise?: number; eyes?: boolean }

/** eight-sided dome with round windows and a lantern, on a drum behind the cornice of a corner */
export function cupola(p: Part, c: Pt2, turned: number, o: Cupola): void {
  const { skin, rib: ZINC, r: R = 3.0, base = 26.2, foot = 31.6, rise = 5.0, eyes = true, body = ZINC } = o;
  const q = new Part();
  const ring = (r: number, y: number): V3[] => Array.from({ length: 8 }, (_, i): V3 => { const a = ((i + 0.5) * Math.PI) / 4; return [Math.sin(a) * r, y, Math.cos(a) * r]; });
  const shell = (m: string, a: V3[], b: V3[], light = 1) => a.forEach((v, i) => { const j = (i + 1) % 8; q.quad(m, v, a[j], b[j], b[i], light); });
  shell(body, ring(R - 0.1, base), ring(R - 0.1, foot - 0.4));
  for (const [y, d] of [[base + 1.1, 0.1], [foot - 0.6, 0.34], [foot - 0.15, 0.2]]) { shell(ZINC, ring(R - 0.12, y - 0.12), ring(R + d, y + 0.05), 0.85); shell(ZINC, ring(R + d, y + 0.05), ring(R + d, y + 0.22)); shell(ZINC, ring(R + d, y + 0.22), ring(R - 0.15, y + 0.3)); }
  const n = 9;
  const prof = Array.from({ length: n + 1 }, (_, i): Pt2 => { const t = (i / n) * Math.PI * 0.43; return [R * Math.cos(t) * 1.0, foot + rise * Math.sin(t)]; });
  for (let k = 0; k < n; k++) shell(skin, ring(prof[k][0], prof[k][1]), ring(prof[k + 1][0], prof[k + 1][1]));
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * Math.PI) / 4;
    for (let k = 0; k < n; k++) q.limb(ZINC, [Math.sin(a) * prof[k][0], prof[k][1], Math.cos(a) * prof[k][0]], [Math.sin(a) * prof[k + 1][0], prof[k + 1][1], Math.cos(a) * prof[k + 1][0]], 0.12, 0.1, 6);
    const b = (i * Math.PI) / 4;
    const w = new Part();
    // round window in a scrolled frame, panel in the drum
    w.arc(ZINC, 0, 0, 0.3, 0.52, -0.7, 0.14, 0, Math.PI * 2, 16); w.arc('#2c363c', 0, 0, 0.001, 0.31, -0.1, 0.03, 0, Math.PI * 2, 14); for (const s of [-1, 1]) { w.arc(ZINC, s * 0.45, 0.42, 0.04, 0.17, 0, 0.16, 0, Math.PI * 2, 8); w.arc(ZINC, s * 0.45, -0.42, 0.04, 0.17, 0, 0.16, 0, Math.PI * 2, 8); }
    if (eyes) q.add(w, Math.sin(b) * R * 0.85, foot + rise * 0.34, Math.cos(b) * R * 0.85, b);
    const e = (R - 0.1) * Math.cos(Math.PI / 8); const f = new Part(); f.box(ZINC, -R * 0.27, R * 0.27, base + 1.9, foot - 1.0, 0, 0.05); f.box(body, -R * 0.2, R * 0.2, base + 2.1, foot - 1.2, 0.05, 0.07); q.add(f, Math.sin(b) * e, 0, Math.cos(b) * e, b);
  }
  const T = prof[n];
  q.lathe(ZINC, [[T[0], T[1] - 0.05], [T[0] + 0.35, T[1] + 0.15], [T[0] + 0.35, T[1] + 0.4], [T[0] + 0.05, T[1] + 0.5], [0.1, T[1] + 0.55]], 0, 0, 16);
  const y = T[1] + 0.5;
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; q.limb(ZINC, [Math.sin(a) * 0.68, y, Math.cos(a) * 0.68], [Math.sin(a) * 0.68, y + 1.7, Math.cos(a) * 0.68], 0.09, 0.08, 6); }
  q.lathe('#3b4348', [[0.3, y], [0.3, y + 1.75]], 0, 0, 8);
  q.lathe(ZINC, [[0.6, y + 1.6], [0.95, y + 1.75], [0.95, y + 1.92], [0.72, y + 2.0], [0.68, y + 2.45], [0.45, y + 2.9], [0.2, y + 3.15], [0.12, y + 3.5], [0.02, y + 3.55]], 0, 0, 12);
  q.ball('metal#b7954f', [0, y + 3.75, 0], 0.22, 10); q.limb('#2d3032', [0, y + 3.9, 0], [0, y + 5.2, 0], 0.035, 0.012, 5);
  p.add(q, c[0], 0, c[1], turned);
}

/** wrought cresting along the edge of a flat roof */
export function crest(p: Part, l: number, y: number): void {
  const n = Math.max(3, Math.round(l / 0.32));
  p.limb('#3c4246', [0, y + 0.12, 0], [l, y + 0.12, 0], 0.025, 0.025, 4); p.limb('#3c4246', [0, y + 0.5, 0], [l, y + 0.5, 0], 0.02, 0.02, 4);
  for (let i = 0; i <= n; i++) { const x = (i * l) / n; const h = i % 3 ? 0.68 : 1.0; p.limb('#3c4246', [x, y, 0], [x, y + h, 0], 0.022, 0.008, 4); if (i < n) p.detail(0.05, () => p.arc('#3c4246', x + l / n / 2, y + 0.31, 0.09, 0.12, -0.01, 0.01, 0, Math.PI * 2, 8)); }
}

