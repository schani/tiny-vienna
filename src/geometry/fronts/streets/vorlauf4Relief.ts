import type { Mat, Part } from '../../heroes/iconicKit';
import { chance, type Pt } from './laneKit';
import { knob } from './vorlaufhofParts';
import { wide } from './wollzeileOdd';

/** The salt trader by Wilhelm Frass in burnt clay: figure on a console, under it a panel with the old quay of the salt boats. y = 0 at the feet, x = 0 in the middle. */
const CLAY = '#a98a61', LIGHT = '#b99a70', DEEP = '#6b5236', SHADE = '#a5a4a0';
type Row = [y: number, half: number, deep: number, x?: number];
/** half round body through the rows, with folds */
const loft = (g: Part, m: Mat, rows: Row[], folds = 0, n = 14, z = 0): void => g.curve(() => {
  const at = ([y, h, d, x = 0]: Row, i: number): [number, number, number] => { const t = (i * Math.PI) / n; return [x - Math.cos(t) * h, y, z + Math.sin(t) * d * (1 + folds * Math.cos(t * 11))]; };
  for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < n; i++) { const [a, b, c, d] = [at(rows[k], i), at(rows[k], i + 1), at(rows[k + 1], i + 1), at(rows[k + 1], i)]; g.quad(m, a, b, c, d); }
});
const figure = (g: Part): void => {
  // hollow in the plaster round the figure
  g.prism(SHADE, [[-0.36, -0.2], [0.36, -0.2], [0.38, 1.5], [0.34, 1.7], [0.17, 1.84], [0.16, 2.06], [0.08, 2.12], [-0.08, 2.12], [-0.16, 2.06], [-0.17, 1.84], [-0.34, 1.7], [-0.38, 1.5]], 0, 0.004);
  loft(g, CLAY, [[0.52, 0.265, 0.17], [0.7, 0.26, 0.18], [0.95, 0.235, 0.19], [1.17, 0.2, 0.17], [1.3, 0.22, 0.19], [1.5, 0.26, 0.2], [1.6, 0.275, 0.17], [1.68, 0.22, 0.13], [1.73, 0.08, 0.1]], 0.07);
  loft(g, LIGHT, [[1.13, 0.215, 0.2], [1.15, 0.22, 0.215], [1.21, 0.215, 0.21], [1.23, 0.2, 0.18]]); g.quad(DEEP, [-0.006, 1.24, 0.225], [0.006, 1.24, 0.225], [0.006, 1.66, 0.16], [-0.006, 1.66, 0.16]);
  for (const s of [-1, 1]) {
    // cape of the shoulders, arms, hands
    loft(g, LIGHT, [[1.55, 0.1, 0.17, s * 0.215], [1.62, 0.1, 0.18, s * 0.2], [1.7, 0.08, 0.14, s * 0.15], [1.74, 0.03, 0.09, s * 0.09]]); g.limb(CLAY, [s * 0.265, 1.58, 0.08], [s * 0.3, 1.36, 0.1], 0.075, 0.07, 8); g.limb(LIGHT, [s * 0.3, 1.34, 0.1], [s * 0.3, 1.38, 0.1], 0.078, 0.078, 8);
    const hand: [number, number, number] = s < 0 ? [-0.05, 0.98, 0.25] : [0.2, 0.93, 0.23]; g.limb(CLAY, [s * 0.3, 1.36, 0.1], [s * 0.285, 1.13, 0.14], 0.06, 0.055, 8); g.limb(CLAY, [s * 0.285, 1.13, 0.14], hand, 0.055, 0.035, 8); knob(g, LIGHT, hand, [0.05, 0.065, 0.035], 7);
    // legs and boots
    loft(g, CLAY, [[0.0, 0.07, 0.15, s * 0.19], [0.1, 0.075, 0.12, s * 0.185], [0.32, 0.085, 0.13, s * 0.175], [0.55, 0.1, 0.15, s * 0.16]]); loft(g, LIGHT, [[0.36, 0.088, 0.14, s * 0.172], [0.4, 0.095, 0.15, s * 0.17], [0.52, 0.09, 0.15, s * 0.165]]); knob(g, LIGHT, [s * 0.19, 0.03, 0.16], [0.075, 0.04, 0.11], 7);
  }
  // salt block before the knees
  g.prism(LIGHT, [[-0.15, 0], [0.15, 0], [0.07, 0.95], [-0.04, 0.95]], 0.05, 0.2); for (const [a, b] of [[-0.15, -0.04], [0.15, 0.07]]) g.quad(CLAY, ...((a < 0 ? [[a, 0, 0.05], [a, 0, 0.2], [b, 0.95, 0.2], [b, 0.95, 0.05]] : [[a, 0, 0.2], [a, 0, 0.05], [b, 0.95, 0.05], [b, 0.95, 0.2]]) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]]));
  // head in its hood
  g.limb(CLAY, [0, 1.68, 0.08], [0, 1.8, 0.1], 0.055, 0.055, 8); loft(g, CLAY, [[1.68, 0.12, 0.09], [1.8, 0.105, 0.13], [1.92, 0.105, 0.14], [1.99, 0.085, 0.13], [2.02, 0.03, 0.06]]); knob(g, LIGHT, [0, 1.855, 0.11], [0.072, 0.115, 0.085], 9); loft(g, CLAY, [[1.935, 0.095, 0.2], [1.97, 0.09, 0.195], [2.0, 0.06, 0.13]]);
  g.prism(LIGHT, [[-0.014, 1.82], [0.014, 1.82], [0.008, 1.9], [-0.008, 1.9]], 0.15, 0.212); for (const s of [-1, 1]) g.box(DEEP, s * 0.032 - 0.016, s * 0.032 + 0.016, 1.885, 1.899, 0.15, 0.19); g.box(DEEP, -0.022, 0.022, 1.788, 1.796, 0.15, 0.186);
  // console with crossed hammers
  g.box(CLAY, -0.27, 0.27, -0.06, 0.0, 0, 0.3, true); g.box(CLAY, -0.25, 0.25, -0.1, -0.06, 0, 0.27); { const o: Pt[] = [[-0.19, -0.38], [0.19, -0.38], [0.24, -0.1], [-0.24, -0.1]]; g.prism(LIGHT, o, 0, 0.25); g.quad(CLAY, [-0.19, -0.38, 0], [-0.19, -0.38, 0.25], [-0.24, -0.1, 0.25], [-0.24, -0.1, 0]); g.quad(CLAY, [0.19, -0.38, 0.25], [0.19, -0.38, 0], [0.24, -0.1, 0], [0.24, -0.1, 0.25]); g.quad(DEEP, [-0.19, -0.38, 0], [0.19, -0.38, 0], [0.19, -0.38, 0.25], [-0.19, -0.38, 0.25]); }
  for (const s of [-1, 1]) { const o: Pt[] = [[-0.115, -0.31], [-0.1, -0.325], [0.09, -0.15], [0.075, -0.135]], h: Pt[] = [[0.05, -0.13], [0.09, -0.175], [0.125, -0.145], [0.085, -0.1]]; for (const k of [o, h]) g.prism(CLAY, s > 0 ? k : k.map(([x, y]): Pt => [-x, y]).reverse(), 0.25, 0.27); }
};
/** panel: water with the boats, behind it the row of houses, writing underneath */
const quay = (g: Part): void => {
  const y0 = -1.0, y1 = -0.22, e = 1.4, z = 0.05; g.flat(CLAY, -e, e, y0, y1, 0.03); for (const [a, b, c, d] of [[-e, e, y1 - 0.045, y1], [-e, -e + 0.05, y0, y1], [e - 0.05, e, y0, y1], [-e, e, y0, y0 + 0.02]]) g.box(LIGHT, a, b, c, d, 0, 0.09, true); g.box(DEEP, -e + 0.05, e - 0.05, y0 + 0.02, y0 + 0.13, 0, 0.055, true); g.detail(0.03, () => wide(g, LIGHT, 'BIS INS XIX. JAHRHUNDERT BRACHTEN DIE SALZER AUF DER DONAU DIE SALZSTÖCKE AN DEN SALZGRIES', 0, y0 + 0.045, 0.055, 2.62, 0.055, 0.006));
  const base = -0.68; let x = -e + 0.06; for (let k = 0; x < e - 0.1; k++) {
    const w = Math.min(0.09 + chance(k, 1) * 0.16, e - 0.06 - x), h = x < 0 ? 0.34 - (x + e) * 0.09 + chance(k, 2) * 0.03 : 0.16 + chance(k, 3) * 0.16, d = z + 0.015 + chance(k, 4) * 0.025, tower = x > 0.1 && k % 4 === 0; g.box(k % 3 ? LIGHT : CLAY, x, x + w, base, base + h, 0.03, d, true);
    if (tower) g.prism(CLAY, [[x + 0.01, base + h], [x + w * 0.6, base + h], [x + w * 0.3 + 0.005, base + h + 0.1]], 0.03, d); else if (x > 0) g.prism(DEEP, [[x, base + h], [x + w, base + h], [x + w * 0.8, base + h + 0.03], [x + w * 0.2, base + h + 0.03]], 0.03, d - 0.004);
    g.detail(0.02, () => { for (let u = x + 0.02; u < x + w - 0.02; u += 0.036) for (let v = base + 0.03; v < base + h - 0.03; v += 0.058) g.flat(DEEP, u, u + 0.016, v, v + 0.03, d + 0.001); }); x += w;
  }
  g.box(CLAY, -e + 0.05, e - 0.05, -0.75, base, 0.03, 0.065, true); for (let k = 0; k < 26; k++) { const u = -e + 0.08 + k * 0.103, v = -0.85 + chance(k, 5) * 0.05; g.prism(k % 2 ? LIGHT : CLAY, [[u, v], [u + 0.12, v - 0.012], [u + 0.13, v + 0.012], [u + 0.05, v + 0.028]], 0.03, 0.055 + chance(k, 6) * 0.02); }
  for (const [u, s] of [[-1.0, 1], [-0.42, 1], [0.24, -1], [0.72, 1], [1.08, -1]]) { const o: Pt[] = [[-0.2, -0.76], [-0.13, -0.81], [0.14, -0.81], [0.24, -0.74], [0.12, -0.77]]; g.prism(LIGHT, s > 0 ? o.map(([a, b]): Pt => [u + a, b]) : o.map(([a, b]): Pt => [u - a, b]).reverse(), 0.03, 0.1); g.box(CLAY, u - 0.07, u + 0.07, -0.77, -0.72, 0.03, 0.095, true); g.limb(DEEP, [u, -0.73, 0.1], [u + s * 0.22, -0.62, 0.09], 0.006, 0.006, 4); knob(g, CLAY, [u - s * 0.12, -0.73, 0.09], [0.018, 0.035, 0.02], 5); }
  for (const u of [-0.98, -0.55, 0.4, 0.8]) g.detail(0.02, () => g.flat(DEEP, u, u + 0.007, y0 + 0.13, y1 - 0.05, 0.0505));
};
export const salter = (g: Part): void => { figure(g); quay(g); };
