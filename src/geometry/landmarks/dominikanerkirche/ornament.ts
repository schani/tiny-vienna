import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { boss, leaf as spray, type Strand } from '../../heroes/hofburgOrnament';
import { smooth, strip } from '../../heroes/palaceKit';
import { shape } from '../../heroes/ringOrnament';
import type { Pt2 } from '../../../types';
import { carve } from './chisel';
import { CARVED, STONE } from './skin';

/** Pieces that front and portal share. */

/** fruit in a row that swells towards the middle */
export function string(p: Part, x0: number, x1: number, y: number, z: number, sag: number, m: Mat = CARVED) {
  const list: Strand[] = [];
  const n = 11;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const r = 0.045 + 0.05 * Math.sin(t * Math.PI);
    const c: V3 = [x0 + (x1 - x0) * t, y - sag * 4 * t * (1 - t), z];
    list.push(boss([c[0], c[1], c[2] + r * 0.4], r * 1.05, r));
    if (i % 2 && i > 1 && i < n - 2) list.push(boss([c[0] + 0.02, c[1] + r * 1.2, c[2] + r * 0.2], r * 0.7, r * 0.7), boss([c[0] - 0.03, c[1] - r * 1.2, c[2] + r * 0.2], r * 0.75, r * 0.75));
  }
  for (const s of [-1, 1]) list.push(spray([[(x0 + x1) / 2 + s * 0.12, y - sag - 0.02, z], [(x0 + x1) / 2 + s * 0.3, y - sag - 0.08, z + 0.05], [(x0 + x1) / 2 + s * 0.42, y - sag - 0.02, z]], 0.05));
  carve(p, m, list);
}

/** heavy garland of fruit hung from ribbons that flutter over it and beside its ends */
export function ribboned(p: Part, x: number, w: number, y: number, z: number, sag: number) {
  const list: Strand[] = [];
  const n = 25;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const k = Math.sin(t * Math.PI);
    const r = 0.035 + 0.075 * k ** 1.6;
    const c: Pt2 = [x - w + 2 * w * t, y - sag * 4 * t * (1 - t)];
    list.push(boss([c[0], c[1], z + r * 0.4], r, r));
    if (k > 0.45) for (const e of [-1, 1]) list.push(boss([c[0] + 0.03 * e, c[1] + e * r * 0.95, z + r * 0.15], r * (0.72 + 0.2 * ((i * 7) % 3) / 2), r * 0.75));
    if (i % 3 === 1) for (const e of [-1, 1]) { const g = (t - 0.5) * 2; list.push(spray([[c[0], c[1] + e * r, z], [c[0] + 0.06 * g, c[1] + e * (r + 0.09), z + 0.05], [c[0] + 0.14 * g, c[1] + e * (r + 0.15), z + 0.01]], 0.045)); }
  }
  carve(p, CARVED, list);
  for (const e of [-1, 1]) {
    const over = smooth([[x + e * w, y + 0.02], [x + e * w * 0.86, y + 0.12], [x + e * w * 0.72, y - 0.04], [x + e * w * 0.55, y + 0.05], [x + e * w * 0.44, y - 0.12], [x + e * w * 0.24, y - 0.1], [x + e * w * 0.12, y - 0.19]], 5);
    strip(p, CARVED, over, over.map((_, i) => 0.085 - 0.03 * Math.abs(Math.sin(i * 0.33)) - i * 0.0008), z - 0.06, 0.045);
    const down = smooth([[x + e * w, y], [x + e * (w + 0.05), y - 0.2], [x + e * (w - 0.08), y - 0.34], [x + e * (w + 0.06), y - 0.5], [x + e * (w - 0.04), y - 0.66]], 5);
    strip(p, CARVED, down, down.map((_, i) => 0.09 - 0.03 * Math.abs(Math.sin(i * 0.4))), z - 0.06, 0.045);
  }
}

/** curved gable: sunk field and a moulded rim with copper on it; the hood spans 2 hw and rises by `rise` */
export function gableArc(p: Part, x: number, y: number, hw: number, rise: number, z0: number, z1: number, w: number, sheet?: Mat) {
  const R = (hw * hw + rise * rise) / (2 * rise);
  const a = Math.asin(hw / R);
  const c = y + rise - R;
  p.arc(STONE, x, c, R - w, R, z0, z1, Math.PI / 2 - a, Math.PI / 2 + a, 16);
  p.arc(STONE, x, c, R - w * 1.7, R - w, z0, z0 + (z1 - z0) * 0.6, Math.PI / 2 - a, Math.PI / 2 + a, 16);
  const o = Array.from({ length: 17 }, (_, i): Pt2 => { const t = Math.PI / 2 - a + (2 * a * i) / 16; return [x + Math.cos(t) * (R - w * 1.6), c + Math.sin(t) * (R - w * 1.6)]; }).filter((q) => q[1] > y - 0.02);
  shape(p, STONE, [...o, [o[o.length - 1][0], y - 0.02], [o[0][0], y - 0.02]], z0 + 0.06);
  if (sheet) p.arc(sheet, x, c, R, R + 0.035, z0 - 0.02, z1 + 0.04, Math.PI / 2 - a, Math.PI / 2 + a, 20);
}

/** base of a statue: moulded foot and top, the die leans in a little */
export function pedestal(p: Part, x: number, y: number, z: number, w: number, h: number) {
  const o = (r: number): Pt2[] => [[x - r, z - r * 0.8], [x - r, z + r * 0.8], [x + r, z + r * 0.8], [x + r, z - r * 0.8]];
  p.run(o(w / 2), [[0.04, y], [0.04, y + h * 0.22], [-0.05, y + h * 0.36], [-0.08, y + h * 0.75], [-0.02, y + h * 0.86], [-0.02, y + h]], STONE, true);
  p.volume(o(w / 2 - 0.02), y, y + h, STONE, null);
}
