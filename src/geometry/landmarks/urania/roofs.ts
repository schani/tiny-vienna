import type { Part, V3 } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { EAST, N0, N1, OVER, S0, S1, S2, S3, WEST, arc, HOLLOW, between, E5 } from './plan';
import { SHEET } from './walls';

/** Terrace, the low storey set back on it, and the white ball over the inscription. Roof faces [x, z, height] from the city's roof model (data.wien.gv.at, CC BY 4.0). */

const FLAT: V3[][] = [
  [[1019.62, -599.43, 23.4], [1014.08, -602.09, 23.4], [1013.9, -599.89, 23.4], [1013.68, -597.13, 23.4], [1019.4, -596.67, 23.4], [1023.4, -596.35, 23.4]],
  [[1014.79, -610.81, 23.4], [1014.55, -607.75, 23.4], [1020.25, -607.29, 23.4], [1025.17, -609.97, 23.4]],
  [[1043.95, -594.7, 23.37], [1044.71, -605.4, 23.37], [1045.6, -604.6, 23.37], [1049.6, -603.9, 23.37], [1051.4, -602.6, 23.37], [1049.6, -599.2, 23.37], [1050, -597.3, 23.37], [1049.78, -596.07, 23.37], [1049.15, -594.98, 23.37], [1048.19, -594.17, 23.37], [1047, -593.73, 23.37], [1045.74, -593.74, 23.37]],
];
const METAL: V3[][] = [
  [[1023.86, -603.05, 25.52], [1020.25, -607.29, 24.76], [1019.62, -599.43, 24.76]],
  [[1044.08, -597.45, 24.76], [1044.4, -601.38, 25.52], [1023.86, -603.05, 25.52], [1019.62, -599.43, 24.76]],
  [[1023.4, -596.35, 23.64], [1043.86, -594.69, 23.64], [1044.08, -597.45, 24.76], [1019.62, -599.43, 24.76]],
  [[1044.71, -605.32, 24.76], [1043.89, -607.24, 24.08], [1044, -608.45, 23.64], [1025.17, -609.97, 23.64], [1020.25, -607.29, 24.76]],
  [[1023.86, -603.05, 25.52], [1044.4, -601.38, 25.52], [1044.71, -605.32, 24.76], [1020.25, -607.29, 24.76]],
];
/** sloping glass roof over the front rooms */
const GLASS: V3[][] = [
  [[1019.62, -599.43, 24.76], [1020.25, -607.29, 24.76], [1014.55, -607.75, 23.6], [1014.08, -602.09, 23.6]],
  [[1014.08, -602.09, 23.5], [1014.48, -607.71, 23.5], [1010.07, -608.07, 23.1], [1009.62, -602.45, 23.1]],
];
const WALL = '#dcd9cf';
const FLOOR = '#b9b1a2';

export function roofs(p: Part) {
  const ring: Pt2[] = [...N0, ...N1, ...arc(WEST, OVER, 36), S0[1], ...S1, ...between(S1[1], S2[0], HOLLOW), ...S2, ...between(S2[1], S3[0], HOLLOW), ...S3, ...arc(EAST, OVER, 34), E5[1]];
  p.volume(ring, 20, 20.36, FLOOR, null);
  p.faces(FLAT, () => '#aaa292', 20.3, WALL);
  p.faces(METAL, () => 'seam#98a09f', 20.3, WALL);
  p.faces(GLASS, () => 'sky#4d6a80', 20.3, WALL);
  // sheet-metal edges
  for (const f of [...FLAT, METAL[2], METAL[3]]) f.forEach((a, i) => {
    const b = f[(i + 1) % f.length];
    if (Math.abs(a[2] - b[2]) > 0.05 || a[2] > 24) return;
    p.limb(SHEET, [a[0], a[2] + 0.03, a[1]], [b[0], b[2] + 0.03, b[1]], 0.07, 0.07, 6);
  });
  // bars of the glass roof
  for (const [a, b, c, d] of GLASS) {
    const at = (u: number, v: number): V3 => {
      const l = (s: V3, t: V3, k: number) => s.map((q, i) => q + (t[i] - q) * k) as V3;
      const [x, z, y] = l(l(a, b, u), l(d, c, u), v);
      return [x, y + 0.02, z];
    };
    for (let i = 0; i <= 4; i++) p.limb('metal#c4c9c8', at(i / 4, 0), at(i / 4, 1), 0.045, 0.045, 6);
    for (let i = 0; i <= 3; i++) p.limb('metal#c4c9c8', at(0, i / 3), at(1, i / 3), 0.04, 0.04, 6);
  }
  // windows of the set-back storey
  const rows: [Pt2, Pt2, number][] = [[[1023.4, -596.35], [1043.86, -594.69], 9], [[1044, -608.45], [1025.17, -609.97], 8], [[1009.62, -602.45], [1010.07, -608.07], 0], [[1010.07, -608.07], [1009.62, -602.45], 3], [[1013.68, -597.13], [1023.4, -596.35], 4]];
  for (const [a, b, n] of rows) if (n) p.on(a, b, (f, len) => {
    for (let i = 0; i < n; i++) {
      const [x, w] = [((i + 0.5) * len) / n, (len / n) * 0.72];
      f.pane({ x, w, lo: 20.5, hi: 22.6 }, 0.02, '#cfd2cd', 2, 1, 0.07, '#53636b');
    }
  });
  // white sun slats on brackets along the street side
  p.on([1013.7, -597], [1040.2, -594.75], (f, len) => {
    for (let i = 0; i < 4; i++) f.box('#f3f3ef', 0, len, 21.75 + i * 0.4, 21.9 + i * 0.4, 0.55, 0.8, true);
    for (let i = 0; i <= 9; i++) f.box('#c9cdca', (i * len) / 9 - 0.04, (i * len) / 9 + 0.04, 20.4, 23.2, 0.42, 0.55, true);
  });
  for (const [x, z] of [[1030, -599.6], [1033.1, -605.5], [1040.5, -604]]) {
    p.lathe('#c8ccc9', [[0.16, 24.6], [0.16, 25.75], [0.24, 25.75], [0.24, 25.85], [0, 25.95]], x, z, 14);
  }
  ball(p);
}

/** white ball on three square slabs that seem to float on each other */
function ball(p: Part) {
  const [x, z] = [1007.25, -605.15];
  p.on([x - 5, z + 0.59], [x + 5, z - 0.59], (f) => {
    const at = (h: number, y0: number, y1: number, m: string) => f.box(m, 5 - h * 0.92, 5 + h * 0.92, y0, y1, -h, h, true);
    at(1.0, 20.4, 22.55, '#e2e1db');
    for (let i = 0; i < 3; i++) {
      at(1.68 + i * 0.03, 22.5 + i * 0.47, 22.84 + i * 0.47, '#f1f1ed');
      if (i < 2) at(1.45, 22.84 + i * 0.47, 22.97 + i * 0.47, '#c9c9c4');
    }
    f.lathe('#dddcd6', [[0.5, 23.78], [0.42, 23.95]], 5, 0, 24);
    f.curve(() => f.lathe('#f3f3f0', Array.from({ length: 21 }, (_, i): Pt2 => [Math.max(0, Math.sin((i / 20) * Math.PI)) * 1.02, 24.92 - Math.cos((i / 20) * Math.PI) * 1.02]), 5, 0, 36));
    f.lathe('#d8d8d4', [[1.02, 24.9], [1.028, 24.92], [1.02, 24.94]], 5, 0, 36);
  });
}
