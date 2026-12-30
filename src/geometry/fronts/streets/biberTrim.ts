import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';

/** Plain mouldings of the quieter houses round Biberstraße. */

/** moulded frame of two steps round a window */
export const jamb = (q: Part, m: Mat, x: number, h: number, lo: number, hi: number, w: number, d: number): void => { for (const s of [-1, 1]) { const a = x + s * h, b = a + s * w; q.box(m, Math.min(a, b), Math.max(a, b), lo, hi, 0, d); } q.box(m, x - h - w, x + h + w, hi, hi + w, 0, d); q.detail(0.06, () => { const t = w * 0.3; for (const s of [-1, 1]) { const b = x + s * (h + w), a = b - s * t; q.box(m, Math.min(a, b), Math.max(a, b), lo, hi + w - t, d, d + 0.03); } q.box(m, x - h - w, x + h + w, hi + w - t, hi + w, d, d + 0.03); }); };
/** sill with a drip of sheet metal; `feet`: on two small scrolls */
export const sillOn = (q: Part, m: Mat, x: number, h: number, y: number, d: number, feet = false): void => { q.box(m, x - h, x + h, y - 0.12, y - 0.02, 0, d, true); q.box('metal#7b7d7c', x - h - 0.02, x + h + 0.02, y - 0.02, y, 0, d + 0.03); if (feet) for (const s of [-1, 1]) bracket(q, m, x + s * (h - 0.14), y - 0.4, y - 0.12, 0, d * 0.8, 0.14); };
/** leaves to both sides of a rosette in a frieze */
export const sprigs = (q: Part, m: Mat, x: number, y: number, w: number, h: number, z: number): void => q.detail(0.08, () => { q.ball(m, [x, y, z], [h * 0.42, h * 0.42, 0.05], 6); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const a = x + s * (h * 0.5 + (k * (w / 2 - h * 0.5)) / 3); q.limb(m, [a, y - h * 0.1, z + 0.02], [a + s * w * 0.15, y + h * (k % 2 ? -0.3 : 0.3), z], 0.05, 0.015, 4); } });
/** garland of fruit between two points, thicker in the middle, ribbons at its ends */
export const festoon = (q: Part, m: Mat, x: number, y: number, w: number, sag: number, z = 0.02): void => q.detail(0.08, () => { const n = 7; for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, a = Math.sin(t * Math.PI); q.ball(m, [x - w / 2 + w * t, y - a * sag, z], [0.055 + a * 0.02, 0.04 + 0.035 * a, 0.045], 4); } for (const s of [-1, 1]) q.limb(m, [x + s * w * 0.5, y + 0.03, z], [x + s * w * 0.52, y - sag * 0.95, z], 0.035, 0.015, 4); });
