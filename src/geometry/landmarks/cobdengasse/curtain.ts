import type { Pt2 } from '../../../types';
import type { Part } from '../../heroes/iconicKit';
import { hash } from '../palais-ephrussi/kit';

/** first and last edge of the metal front along Cobdengasse; foot and top on both sides of the house */
export const X0 = 7.58;
export const X1 = 40.43;
export const FOOT = 4.35;
export const TOP = 21.74;
export const FIN = '#e3e7e4';
const [SHEET, SLAB, GAP, CAP] = ['#8b9597', '#a0abad', '#23282a', '#8d9b93'];
/** face of the sheets before the wall, edge of the white fins */
const [Z, EDGE] = [0.6, 0.94];
const BAY = (X1 - X0) / 7;
const CELL = 0.9;
const ROW = 0.924;
/** upper edge of the uppermost row of slabs */
const FIRST = 20.92;

/** plate of sheet metal, a little lighter or darker than the next one */
const sheet = (p: Part, x0: number, x1: number, y0: number, y1: number): void => p.flat(SHEET, x0 + 0.008, x1 - 0.008, y0 + 0.01, y1 - 0.01, Z, 0.94 + 0.1 * hash(x0 * 1.7, y0));

/** slab that stands free before its plate, slightly swollen, with a bright rim and a dark gap behind */
function slab(p: Part, x0: number, y0: number): void {
  const [x1, y1] = [x0 + CELL - 0.02, y0 + ROW - 0.02];
  const [back, rim] = [Z + 0.2, Z + 0.25];
  p.box(GAP, x0 + 0.07, x1 - 0.07, y0 + 0.07, y1 - 0.03, Z, back);
  p.box(FIN, x0, x1, y0, y1, back, rim, true);
  // swollen face: four strips each way over the rim
  const n = 4;
  const at = (i: number, j: number): [number, number, number] => { const [u, v] = [i / n, j / n]; return [x0 + 0.012 + (x1 - x0 - 0.024) * u, y0 + 0.012 + (y1 - y0 - 0.024) * v, rim + 0.004 + 0.05 * Math.sqrt(Math.sin(Math.PI * u) * Math.sin(Math.PI * v))]; };
  const l = 0.97 + 0.07 * hash(x0, y0 * 1.3);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) p.quad(SLAB, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), l);
}

/** the metal front: bays between white fins, in each nine rows with two free slabs */
export function curtain(p: Part, X0: number, bays: number): void {
  const X1 = X0 + bays * BAY;
  p.flat(GAP, X0, X1, FOOT + 0.2, TOP, Z - 0.01);
  for (let b = 0; b < bays; b++) {
    const x = X0 + b * BAY + (BAY - 5 * CELL) / 2;
    const cell = (i: number): Pt2 => [i === 0 ? X0 + b * BAY : x + i * CELL, i === 4 ? X0 + (b + 1) * BAY : x + (i + 1) * CELL];
    // blind band above, laid with wider plates
    for (let i = 0; i < 2; i++) sheet(p, X0 + (b + i / 2) * BAY, X0 + (b + (i + 1) / 2) * BAY, FIRST, TOP - 0.02);
    for (let r = 0; r < 18; r++) for (let i = 0; i < 5; i++) {
      const y = FIRST - (r + 1) * ROW;
      if (y < FOOT) continue;
      sheet(p, ...cell(i), Math.max(y, FOOT + 0.26), y + ROW);
      if (r % 2 === 0 && (i === 1 || i === 3)) slab(p, x + i * CELL + 0.01, y + 0.01);
    }
    const last = FIRST - 17 * ROW;
    if (last - FOOT > 0.4) for (let i = 0; i < 5; i++) sheet(p, ...cell(i), FOOT + 0.26, last);
  }
  // fins, jointed every three metres
  for (let b = 0; b <= bays; b++) {
    const x = Math.min(X1 - 0.085, Math.max(X0 + 0.085, X0 + b * BAY));
    let y = FOOT + (b % bays ? 0.06 : 0.3);
    for (const top of [7.2, 10.13, 13.06, 16.0, 18.93, TOP - 0.02]) { p.box(FIN, x - 0.085, x + 0.085, y, top - 0.012, Z - 0.02, EDGE); y = top; }
    p.box(GAP, x - 0.07, x + 0.07, FOOT + 0.3, TOP - 0.02, Z - 0.02, EDGE - 0.02);
  }
  // box at the foot with its soffit, cap above
  p.box('#959c96', X0, X1, FOOT, FOOT + 0.27, 0, Z + 0.09);
  p.box(CAP, X0 - 0.03, X1 + 0.03, TOP - 0.02, TOP + 0.1, 0, EDGE + 0.05, true);
  for (let i = 1; i < 2 * bays; i++) p.box('#a3afa8', X0 + (i * BAY) / 2 - 0.02, X0 + (i * BAY) / 2 + 0.02, TOP - 0.03, TOP + 0.115, 0, EDGE + 0.06);
  // white cheeks with three ribs
  for (const [x, s] of [[X0, -1], [X1, 1]] as Pt2[]) {
    const [a, b] = [Math.min(x, x + s * 0.02), Math.max(x, x + s * 0.02)];
    p.box(FIN, a, b, FOOT + 0.3, TOP - 0.02, 0, EDGE); p.box('#d3d3cb', a, b, FOOT, FOOT + 0.29, 0, EDGE);
    for (const z of [0.1, 0.3, 0.5]) p.box(FIN, Math.min(x, x + s * 0.07), Math.max(x, x + s * 0.07), FOOT + 0.3, TOP - 0.02, z, z + 0.06);
  }
  p.box('#d3d3cb', X0, X0 + 0.17, FOOT, FOOT + 0.29, 0, EDGE); p.box('#d3d3cb', X1 - 0.17, X1, FOOT, FOOT + 0.29, 0, EDGE);
}
