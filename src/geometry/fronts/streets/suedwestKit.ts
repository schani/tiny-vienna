import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { frame as panel, scroll, shell } from '../../heroes/palaceKit';
import { leaf, rosette } from '../../heroes/ringOrnament';
import type { FrontMember, FrontPlan } from '../plan';

/** Ornament that several houses between Graben and Lobkowitzplatz share, each drawn round x = 0 on the plane z = 0. */

export const both = [-1, 1] as const;
/** members that place a piece, and the first row of a front that draws its own ground floor */
export const setOf = (street: string) => (name: string, line: number, at: number[] = [-1], y = 0): FrontMember[] => at.map((k) => ({ is: 'piece', name: `${street}${name}`, at: k, y, line }));
export const none: FrontPlan['rows'][number] = { y: [-1, -0.9], at: [] };
/** n places at equal distances, the first and the last `pad` from the ends */
export const evenly = (length: number, n: number, pad: number, last = pad): number[] => Array.from({ length: n }, (_, i) => pad + (i * (length - pad - last)) / Math.max(1, n - 1));

/** moulding that follows a curve; `up` gives its height over y at -1 to 1 */
export function wave(p: Part, m: Mat, half: number, y: number, d: number, up: (t: number) => number, h = 0.2, n = 16): void {
  const at = (i: number): Pt2 => { const t = (2 * i) / n - 1; return [t * half, y + up(t)]; };
  p.curve(() => { for (const [lo, hi, e] of [[0, h * 0.45, d * 0.6], [h * 0.45, h, d]]) for (let i = 0; i < n; i++) {
    const [a, b] = [at(i), at(i + 1)];
    p.quad(m, [a[0], a[1] + lo, e], [b[0], b[1] + lo, e], [b[0], b[1] + hi, e], [a[0], a[1] + hi, e]);
    p.quad(m, [a[0], a[1] + hi, e], [b[0], b[1] + hi, e], [b[0], b[1] + hi, 0], [a[0], a[1] + hi, 0]);
    p.quad(m, [a[0], a[1] + lo, 0], [b[0], b[1] + lo, 0], [b[0], b[1] + lo, e], [a[0], a[1] + lo, e], 0.8);
  } });
  for (const s of both) p.box(m, s * half - 0.015, s * half + 0.015, y + up(s), y + up(s) + h, 0, d);
}
/** level ends and a soft bow (or a point) in the middle */
export const bowOf = (rise: number, flat = 0.62, sharp = false) => (t: number): number => { const u = Math.abs(t); return u > flat ? 0 : rise * (sharp ? 1 - u / flat : 0.5 + 0.5 * Math.cos((Math.PI * u) / flat)); };

/** leaves that roll out from a shell in the middle: the ornament of a frieze, about 2 half wide and h high */
export function rocaille(q: Part, m: Mat, half: number, y: number, h: number, z = 0.05, middle = true): void {
  q.detail(0.1, () => {
    if (middle) shell(q, m, 0, y - h * 0.3, z, h * 0.62);
    for (const s of both) {
      leaf(q, m, [s * half * 0.22, y - h * 0.32], [s * half * 0.62, y + h * 0.2], h * 0.42, z, 0.07, s * h * 0.35, true);
      leaf(q, m, [s * half * 0.55, y + h * 0.24], [s * half * 0.95, y - h * 0.22], h * 0.34, z, 0.06, s * h * 0.3, true);
      rosette(q, m, s * half * 0.6, y - h * 0.18, z, h * 0.16);
    }
  });
}
/** three small drops under a sill */
export const drops = (q: Part, m: Mat, half: number, y: number): void => q.detail(0.08, () => {
  leaf(q, m, [0, y], [0, y - 0.42], 0.3, 0, 0.08, 0, true); rosette(q, m, 0, y - 0.12, 0.02, 0.1);
  for (const s of both) { rosette(q, m, s * half * 0.85, y - 0.12, 0, 0.11); leaf(q, m, [s * half * 0.75, y - 0.08], [s * half * 0.3, y - 0.12], 0.12, 0, 0.05, 0.06, true); }
});
/** bracket with leaves that hang from it, beside the frieze of a window */
export function hung(q: Part, m: Mat, x: number, y0: number, y1: number, d = 0.24, w = 0.22, tail = 0.6): void {
  scroll(q, m, x, y0, y1, 0, d, w);
  if (tail) q.detail(0.08, () => { leaf(q, m, [x, y0 + 0.06], [x, y0 - tail], w * 0.95, 0, 0.09, 0, true); q.ball(m, [x, y0 - tail * 0.45, 0.06], [w * 0.3, 0.09, 0.05], 6); });
}
/** level hood: ledge of three steps, its upper edge at y */
export function shelf(q: Part, m: Mat, half: number, y: number, d = 0.32, h = 0.26): void {
  q.run([[-half, 0], [half, 0]], [[0, y - h], [d * 0.4, y - h + 0.02], [d * 0.5, y - h * 0.6], [d * 0.92, y - h * 0.5], [d, y - h * 0.2], [d, y - 0.01], [0, y + 0.03]], m);
}
/** gable on a ledge: foot at y, height `rise` */
export function gabled(q: Part, m: Mat, half: number, y: number, rise: number, d = 0.36): void {
  shelf(q, m, half, y, d); q.prism(m, [[-half + 0.08, y], [half - 0.08, y], [0, y + rise - 0.06]], 0, 0.08);
  for (const s of both) { const o: Pt2[] = [[s * (half + 0.03), y + 0.0], [s * (half + 0.03), y + 0.16], [0, y + rise + 0.16], [0, y + rise]]; q.prism(m, s > 0 ? o : o.reverse(), 0, d + 0.03); }
}
/** sill with a small ledge, brackets under it where `b` is given */
export function ledge(q: Part, m: Mat, half: number, y: number, d = 0.2, b = 0): void {
  q.run([[-half, 0], [half, 0]], [[0, y - 0.18], [d * 0.45, y - 0.16], [d, y - 0.08], [d, y], [0, y + 0.02]], m);
  if (b) for (const s of both) scroll(q, m, s * (half - 0.2), y - 0.15 - b, y - 0.16, 0, d * 0.75, 0.2);
}
/** row of rings hooked into each other */
export const rings = (q: Part, m: Mat, half: number, y: number, r: number, z = 0.03): void => q.detail(r * 0.6, () => { const n = Math.max(2, Math.round((half * 2) / (r * 1.5))); for (let i = 0; i < n; i++) q.arc(m, -half + ((i + 0.5) * half * 2) / n, y, r * 0.55, r, z, z + 0.04, 0, Math.PI * 2, 12); });
/** plate with a moulded edge */
export const plate = (q: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, d = 0.05): void => { q.box(m, x0, x1, y0, y1, 0, d); panel(q, m, x0 + 0.05, x1 - 0.05, y0 + 0.05, y1 - 0.05, d, 0.05, 0.03); };
/** capital of leaves with two small scrolls */
export function leafCap(q: Part, m: Mat, x: number, y0: number, y1: number, w: number, d: number): void {
  const h = y1 - y0; q.box(m, x - w * 0.46, x + w * 0.46, y0, y1 - h * 0.14, 0, d); q.box(m, x - w * 0.62, x + w * 0.62, y1 - h * 0.14, y1, 0, d + 0.12); q.box(m, x - w * 0.52, x + w * 0.52, y0 - 0.06, y0, 0, d + 0.05);
  q.detail(0.1, () => { for (const [k, u, t] of [[-0.36, 0, 0.5], [0, 0, 0.5], [0.36, 0, 0.5], [-0.2, 0.2, 0.78], [0.2, 0.2, 0.78]]) leaf(q, m, [x + k * w, y0 + h * u], [x + k * w * 1.1, y0 + h * t], w * 0.34, d, 0.09, 0, true); for (const s of both) q.arc(m, x + s * w * 0.42, y1 - h * 0.28, h * 0.05, h * 0.17, d - 0.02, d + 0.12, 0, Math.PI * 2, 10); rosette(q, m, x, y1 - h * 0.12, d + 0.1, h * 0.12); });
}
/** pilaster from y0 to y1 with foot and leaf capital */
export function order(q: Part, m: Mat, x: number, w: number, y0: number, y1: number, d: number, o: { cap?: number; capM?: Mat; sunk?: boolean; foot?: boolean } = {}): void {
  const { cap = w * 0.95, capM = m, sunk = false, foot = true } = o;
  q.box(m, x - w / 2, x + w / 2, y0, y1 - cap, 0, d); if (sunk) panel(q, m, x - w / 2 + 0.1, x + w / 2 - 0.1, y0 + 0.45, y1 - cap - 0.25, d, 0.05, 0.03);
  if (foot) { q.box(m, x - w / 2 - 0.08, x + w / 2 + 0.08, y0, y0 + 0.16, 0, d + 0.08); q.box(m, x - w / 2 - 0.04, x + w / 2 + 0.04, y0 + 0.16, y0 + 0.28, 0, d + 0.04); }
  leafCap(q, capM, x, y1 - cap, y1, w, d);
}
/** two shutters folded back beside a window from y0 to y1 */
export const shutters = (q: Part, m: Mat, x: number, half: number, y0: number, y1: number, w = 0.62): void => { for (const s of both) { const c = x + s * (half + 0.08 + w / 2); q.box(m, c - w / 2, c + w / 2, y0, y1, 0.03, 0.08); for (const [a, b] of [[0.06, 0.38], [0.42, 0.94]]) panel(q, m, c - w / 2 + 0.07, c + w / 2 - 0.07, y0 + (y1 - y0) * a, y0 + (y1 - y0) * b, 0.08, 0.04, 0.02); } };
/** guard stone beside a gate */
export const guard = (q: Part, x: number, z = 0.2, m: Mat = '#8f8a80'): void => q.lathe(m, [[0.26, -0.6], [0.24, 0.18], [0.19, 0.42], [0.09, 0.52], [0, 0.55]], x, z, 9);
/** down pipe */
export const pipe = (q: Part, x: number, y1: number, z = 0.1, m: Mat = 'metal#6b6d6a'): void => q.limb(m, [x, 0.1, z], [x, y1, z], 0.055, 0.055, 7);
/** plate of a street number */
export const number = (q: Part, x: number, y: number, s: string, m: Mat = '#26345c', z = 0): void => { q.box(m, x - 0.17, x + 0.17, y - 0.12, y + 0.12, z, z + 0.03); q.detail(0.03, () => q.text('#e9e8e2', s, x, y - 0.06, 0.13, z + 0.032, 0, 6.4, true)); };
